use crossbeam_channel::{unbounded, Receiver, Sender};
use std::sync::Mutex;
use tauri::{AppHandle, Emitter, Manager};
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext, WhisperContextParameters};

use transcribe_rs::onnx::canary::{CanaryModel, CanaryParams};
use transcribe_rs::onnx::gigaam::{GigaAMModel, GigaAMParams};
use transcribe_rs::onnx::parakeet::{ParakeetModel, ParakeetParams, TimestampGranularity};
use transcribe_rs::onnx::Quantization;

lazy_static::lazy_static! {
    pub static ref LOADED_MODEL_ID: Mutex<Option<String>> = Mutex::new(None);
    pub static ref DIAGNOSTIC_LAST_ACTIVITY: Mutex<std::time::Instant> = Mutex::new(std::time::Instant::now());
    pub static ref DIAGNOSTIC_HOTKEY_PRESS_COUNT: std::sync::atomic::AtomicUsize = std::sync::atomic::AtomicUsize::new(0);
    pub static ref DIAGNOSTIC_MODEL_STATE: Mutex<String> = Mutex::new("Unloaded".to_string());
    pub static ref DIAGNOSTIC_HOTKEY_TIME: Mutex<Option<std::time::Instant>> = Mutex::new(None);
}

pub fn is_model_loaded(model_id: &str) -> bool {
    let guard = LOADED_MODEL_ID.lock().unwrap();
    guard.as_deref() == Some(model_id)
}

enum ActiveModel {
    Whisper(WhisperContext),
    Parakeet(ParakeetModel),
    Canary(CanaryModel),
    GigaAM(GigaAMModel),
    Ggml {
        _model: transcribe_cpp::Model,
        session: transcribe_cpp::Session,
    },
}

pub enum TranscribeMsg {
    Request(TranscribeRequest),
    Preload { app: AppHandle, model_id: String, generation: u64 },
    UnloadModel,
    StreamChunk { app: AppHandle, samples: Vec<f32> },
    StreamCancel,
}

pub struct TranscriberState {
    tx: Sender<TranscribeMsg>,
}

pub struct TranscribeRequest {
    pub generation: u64,
    pub samples: Vec<f32>,
    pub model_id: String,
    pub app: AppHandle,
    pub is_retranscription: Option<i64>,
}

pub fn init_transcriber(app: &tauri::App) {
    let (tx, rx) = unbounded::<TranscribeMsg>();

    std::thread::spawn(move || {
        transcriber_worker(rx);
    });

    app.manage(TranscriberState { tx });
}

pub fn preload_model(app: &AppHandle, model_id: String) {
    if let Some(state) = app.try_state::<TranscriberState>() {
        let _ = state.tx.send(TranscribeMsg::Preload {
            app: app.clone(),
            model_id,
            generation: crate::inference_control::generation(),
        });
    }
}

pub fn unload_model(app: &AppHandle) {
    crate::inference_control::cancel();
    if let Some(state) = app.try_state::<TranscriberState>() {
        let _ = state.tx.send(TranscribeMsg::UnloadModel);
    }
}

pub fn request_transcription(
    app: &AppHandle,
    samples: Vec<f32>,
    model_id: String,
    is_retranscription: Option<i64>,
) {
    let state = app.state::<TranscriberState>();
    let req = TranscribeRequest {
        generation: crate::inference_control::generation(),
        samples,
        model_id,
        app: app.clone(),
        is_retranscription,
    };
    let _ = state.tx.send(TranscribeMsg::Request(req));
}

pub fn send_stream_chunk(app: &AppHandle, samples: Vec<f32>) {
    if let Some(state) = app.try_state::<TranscriberState>() {
        let _ = state.tx.send(TranscribeMsg::StreamChunk {
            app: app.clone(),
            samples,
        });
    }
}

pub fn cancel_stream(app: &AppHandle) {
    crate::inference_control::cancel();
    if let Some(state) = app.try_state::<TranscriberState>() {
        let _ = state.tx.send(TranscribeMsg::StreamCancel);
    }
}

fn emit_transcription_error(app: &AppHandle, history_id: Option<i64>, code: &str) {
    if let Some(id) = history_id {
        let _ = app.emit("retranscription-error", (id, format!("Error: {code}")));
    } else {
        crate::audio::stop_failed_capture(app);
        let _ = app.emit("transcription-done", format!("Error: {code}"));
    }
}

fn request_cancelled(req: &TranscribeRequest) -> bool {
    if req.generation == crate::inference_control::generation() {
        return false;
    }
    if let Some(id) = req.is_retranscription {
        let _ = req.app.emit(
            "retranscription-error",
            (id, "Error: err_transcription_cancelled"),
        );
    }
    true
}

fn emit_request_error(req: &TranscribeRequest, code: &str) {
    if !request_cancelled(req) {
        emit_transcription_error(&req.app, req.is_retranscription, code);
    }
}

fn load_model_instance(model_id: &str) -> Result<ActiveModel, String> {
    let model_def = crate::models::MODELS
        .iter()
        .find(|m| m.id == model_id)
        .ok_or_else(|| format!("Unknown model: {model_id}"))?;
    let model_dir = crate::models::get_model_path(model_def.id);
    let start = std::time::Instant::now();
    crate::log_debug(&format!(
        "[transcribe] loading model={model_id}, engine={}",
        model_def.engine
    ));
    *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Loading".to_string();
    let result = if !crate::models::is_model_downloaded(model_def) {
        Err("Model files are missing or incomplete; download the model again".to_string())
    } else {
        match model_def.engine {
            "whisper" => {
                let path = model_dir.join(model_def.files[0].0);
                WhisperContext::new_with_params(&path, WhisperContextParameters::default())
                    .map(ActiveModel::Whisper)
                    .map_err(|e| e.to_string())
            }
            "onnx" => match model_def.id {
                "parakeet" => ParakeetModel::load(&model_dir, &Quantization::Int8)
                    .map(ActiveModel::Parakeet)
                    .map_err(|e| e.to_string()),
                "canary" => CanaryModel::load(&model_dir, &Quantization::Int8)
                    .map(ActiveModel::Canary)
                    .map_err(|e| e.to_string()),
                "gigaam" => GigaAMModel::load(&model_dir, &Quantization::Int8)
                    .map(ActiveModel::GigaAM)
                    .map_err(|e| e.to_string()),
                _ => Err(format!("Unknown ONNX model: {model_id}")),
            },
            "ggml" => {
                let path = model_dir.join(model_def.files[0].0);
                transcribe_cpp::Model::load(&path)
                    .map_err(|e| e.to_string())
                    .and_then(|model| {
                        model.session().map_err(|e| e.to_string()).map(|session| {
                            ActiveModel::Ggml {
                                _model: model,
                                session,
                            }
                        })
                    })
            }
            _ => Err(format!("Unknown engine: {}", model_def.engine)),
        }
    };
    let elapsed = start.elapsed().as_secs_f64();
    match &result {
        Ok(_) => {
            *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Loaded".to_string();
            crate::log_debug(&format!(
                "[transcribe] model={model_id} loaded in {elapsed:.2}s"
            ));
        }
        Err(e) => {
            *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Unloaded (Load Failed)".to_string();
            crate::log_debug(&format!(
                "[transcribe] model={model_id} load failed after {elapsed:.2}s: {e}"
            ));
        }
    }
    result
}

fn transcriber_worker(rx: Receiver<TranscribeMsg>) {
    let mut active_model: Option<ActiveModel> = None;
    let mut active_model_id: Option<String> = None;
    let mut active_stream: Option<transcribe_cpp::Stream<'static>> = None;
    let mut last_stream_emit_time: Option<std::time::Instant> = None;
    let mut last_emitted_text = String::new();
    let mut last_typed_committed_len: usize = 0;
    let mut live_typing_aborted = false;
    let mut last_activity = std::time::Instant::now();
    let mut last_app: Option<AppHandle> = None;

    loop {
        let msg = match rx.recv_timeout(std::time::Duration::from_secs(5)) {
            Ok(m) => m,
            Err(crossbeam_channel::RecvTimeoutError::Timeout) => {
                let settings = crate::settings::load_settings();
                if settings.auto_unload_idle_minutes > 0 && active_model.is_some() {
                    let idle_dur = std::time::Duration::from_secs(
                        settings.auto_unload_idle_minutes as u64 * 60,
                    );
                    if last_activity.elapsed() >= idle_dur {
                        let mut is_busy = false;
                        if let Some(app) = &last_app {
                            let state_arc = app.state::<std::sync::Arc<std::sync::Mutex<
                                crate::audio::AudioState,
                            >>>();
                            let state = state_arc.inner().lock().unwrap();
                            is_busy = state.is_recording || state.is_processing;
                        }

                        if is_busy {
                            last_activity = std::time::Instant::now();
                        } else {
                            if let Some(mut stream) = active_stream.take() {
                                stream.reset();
                            }
                            last_emitted_text.clear();
                            last_stream_emit_time = None;
                            last_typed_committed_len = 0;
                            live_typing_aborted = false;
                            active_model = None;
                            active_model_id = None;
                            *LOADED_MODEL_ID.lock().unwrap() = None;
                            *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Unloaded".to_string();
                            DIAGNOSTIC_HOTKEY_PRESS_COUNT
                                .store(0, std::sync::atomic::Ordering::SeqCst);
                            if let Some(app) = &last_app {
                                let _ = app.emit("model-unloaded", ());
                            }
                            println!("[info][transcribe] Model unloaded due to idle timeout");
                        }
                    }
                }
                continue;
            }
            Err(crossbeam_channel::RecvTimeoutError::Disconnected) => break,
        };

        match msg {
            TranscribeMsg::UnloadModel => {
                if let Some(mut stream) = active_stream.take() {
                    stream.reset();
                }
                last_emitted_text.clear();
                last_stream_emit_time = None;
                last_typed_committed_len = 0;
                live_typing_aborted = false;
                active_model = None;
                active_model_id = None;
                *LOADED_MODEL_ID.lock().unwrap() = None;
                *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Unloaded".to_string();
                if let Some(app) = &last_app {
                    let _ = app.emit("model-unloaded", ());
                }
                println!("[info][transcribe] Model explicitly unloaded");
            }
            TranscribeMsg::StreamCancel => {
                if let Some(mut stream) = active_stream.take() {
                    stream.reset();
                }
                last_emitted_text.clear();
                last_stream_emit_time = None;
                last_typed_committed_len = 0;
                live_typing_aborted = false;
            }
            TranscribeMsg::StreamChunk { app, samples } => {
                last_app = Some(app.clone());
                last_activity = std::time::Instant::now();

                if active_stream.is_none() {
                    last_emitted_text.clear();
                    last_stream_emit_time = None;
                    last_typed_committed_len = 0;
                    live_typing_aborted = false;
                    if let Some(ActiveModel::Ggml { session, .. }) = active_model.as_mut() {
                        let run_opts = transcribe_cpp::RunOptions::default();
                        let stream_opts = transcribe_cpp::StreamOptions {
                            commit_policy: transcribe_cpp::CommitPolicy::Auto,
                            stable_prefix_agreement_n: 3,
                            family: None,
                        };
                        if let Ok(st) = session.stream(&run_opts, &stream_opts) {
                            let st_static: transcribe_cpp::Stream<'static> =
                                unsafe { std::mem::transmute(st) };
                            active_stream = Some(st_static);
                        }
                    }
                }

                if let Some(stream) = active_stream.as_mut() {
                    if let Ok(update) = stream.feed(&samples) {
                        let stream_text = stream.text();
                        let current_text = stream_text.display();
                        let current_committed = stream_text.committed;

                        let settings = crate::settings::load_settings();
                        let is_mini = settings.overlay_skin == "mini";
                        let is_streaming = settings.streaming_input && crate::paste::supports_live_typing();

                        // Live typing into target window for Mini skin
                        if is_mini && is_streaming && !live_typing_aborted {
                            if current_committed.len() > last_typed_committed_len {
                                let delta = &current_committed[last_typed_committed_len..];
                                let target_hwnd = {
                                    let state_arc = app.state::<std::sync::Arc<std::sync::Mutex<crate::audio::AudioState>>>();
                                    let state = state_arc.inner().lock().unwrap();
                                    state.target_hwnd
                                };

                                if crate::paste::type_text_delta(delta, target_hwnd) {
                                    last_typed_committed_len = current_committed.len();
                                } else {
                                    live_typing_aborted = true;
                                    println!("[info][transcribe] Live typing aborted due to target window focus loss");
                                    let _ = app.emit("live-typing-focus-lost", ());
                                }
                            }
                        }

                        let should_emit = update.committed_changed
                            || last_stream_emit_time
                                .map_or(true, |t| t.elapsed() >= std::time::Duration::from_millis(300))
                            || (last_emitted_text.is_empty() && !current_text.is_empty());

                        if should_emit && current_text != last_emitted_text {
                            let _ = app.emit("live-transcription", &current_text);
                            last_emitted_text = current_text;
                            last_stream_emit_time = Some(std::time::Instant::now());
                        }
                    }
                }
            }
            TranscribeMsg::Preload { app, model_id, generation } => {
                if generation != crate::inference_control::generation() {
                    continue;
                }
                last_app = Some(app.clone());
                if active_model_id.as_deref() != Some(&model_id) || active_model.is_none() {
                    if let Some(mut stream) = active_stream.take() {
                        stream.reset();
                    }
                    last_emitted_text.clear();
                    last_stream_emit_time = None;
                    last_typed_committed_len = 0;
                    live_typing_aborted = false;
                    let _ = app.emit("model-loading", ());
                    active_model = None;
                    active_model_id = None;
                    *LOADED_MODEL_ID.lock().unwrap() = None;
                    let loaded = load_model_instance(&model_id);
                    if generation != crate::inference_control::generation() {
                        *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Unloaded".to_string();
                        let _ = app.emit("model-unloaded", ());
                        continue;
                    }
                    if let Ok(m) = loaded {
                        active_model = Some(m);
                        active_model_id = Some(model_id.clone());
                        *LOADED_MODEL_ID.lock().unwrap() = Some(model_id);
                        let _ = app.emit("model-loaded", ());
                    } else {
                        let _ = app.emit("model-unloaded", ());
                        emit_transcription_error(&app, None, crate::models::model_load_error_code(&model_id));
                    }
                }
                last_activity = std::time::Instant::now();
            }
            TranscribeMsg::Request(req) => {
                if request_cancelled(&req) {
                    continue;
                }
                crate::log_debug(&format!("[transcribe] request: samples={}, retranscription={}",
                    req.samples.len(), req.is_retranscription.is_some()));
                let app = req.app.clone();
                last_app = Some(app.clone());

                let was_streaming = active_stream.is_some();

                if req.is_retranscription.is_none() && !was_streaming {
                    let _ = app.emit("processing-started", ());
                }

                if active_model_id.as_deref() != Some(&req.model_id) || active_model.is_none() {
                    if let Some(mut stream) = active_stream.take() {
                        stream.reset();
                    }
                    last_emitted_text.clear();
                    last_stream_emit_time = None;
                    last_typed_committed_len = 0;
                    live_typing_aborted = false;
                    let _ = app.emit("model-loading", ());
                    active_model = None;
                    active_model_id = None;
                    *LOADED_MODEL_ID.lock().unwrap() = None;
                    let loaded = load_model_instance(&req.model_id);
                    if request_cancelled(&req) {
                        *DIAGNOSTIC_MODEL_STATE.lock().unwrap() = "Unloaded".to_string();
                        let _ = app.emit("model-unloaded", ());
                        continue;
                    }
                    if let Ok(m) = loaded {
                        active_model = Some(m);
                        active_model_id = Some(req.model_id.clone());
                        *LOADED_MODEL_ID.lock().unwrap() = Some(req.model_id.clone());
                        let _ = app.emit("model-loaded", ());
                    } else {
                        let _ = app.emit("model-unloaded", ());
                        emit_request_error(&req, crate::models::model_load_error_code(&req.model_id));
                        continue;
                    }
                }

                let inference_start = std::time::Instant::now();
                let mut result_text = String::new();

                if let Some(am) = active_model.as_mut() {
                    let settings = crate::settings::load_settings();
                    let model_settings = settings
                        .model_settings
                        .get(&req.model_id)
                        .cloned()
                        .unwrap_or_default();

                    match am {
                        ActiveModel::Whisper(ctx) => {
                            let mut state = match ctx.create_state() {
                                Ok(state) => state,
                                Err(e) => {
                                    crate::log_debug(&format!("[transcribe] Whisper state creation failed: {e}"));
                                    emit_request_error(&req, "err_transcription_failed");
                                    continue;
                                }
                            };

                            let mut params =
                                FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
                            params.set_language(Some(&model_settings.language));
                            params.set_print_special(false);
                            params.set_print_progress(false);
                            params.set_print_realtime(false);
                            params.set_print_timestamps(false);
                            
                            let n_threads = num_cpus::get_physical().max(1) as std::os::raw::c_int;
                            params.set_n_threads(n_threads);

                            let mut abort = crate::inference_control::WhisperAbort::new(req.generation, req.samples.len());
                            // state.full is synchronous; abort outlives every callback.
                            unsafe {
                                params.set_abort_callback(Some(crate::inference_control::whisper_abort));
                                params.set_abort_callback_user_data((&mut abort as *mut crate::inference_control::WhisperAbort).cast());
                                params.set_start_encoder_callback(Some(crate::inference_control::whisper_encoder_begin));
                                params.set_start_encoder_callback_user_data((&mut abort as *mut crate::inference_control::WhisperAbort).cast());
                            }

                            if let Some(prompt) = &model_settings.initial_prompt {
                                if !prompt.trim().is_empty() {
                                    params.set_initial_prompt(prompt);
                                }
                            }

                            if let Err(e) = state.full(params, &req.samples) {
                                crate::log_debug(&format!("[transcribe] Whisper inference failed: {e}"));
                                if !request_cancelled(&req) {
                                    let code = if abort.timed_out() { "err_transcription_timeout" } else { "err_transcription_failed" };
                                    emit_request_error(&req, code);
                                }
                                continue;
                            }

                            if request_cancelled(&req) {
                                continue;
                            }
                            if abort.timed_out() {
                                emit_request_error(&req, "err_transcription_timeout");
                                continue;
                            }

                            let num_segments = state.full_n_segments();
                            for i in 0..num_segments {
                                if let Some(segment) = state.get_segment(i) {
                                    if let Ok(text) = segment.to_str() {
                                        result_text.push_str(text);
                                    }
                                }
                            }
                        }
                        ActiveModel::Parakeet(model) => {
                            let lang = if model_settings.language == "auto" {
                                None
                            } else {
                                Some(model_settings.language.clone())
                            };
                            match model.transcribe_with(
                                &req.samples,
                                &ParakeetParams {
                                    language: lang,
                                    timestamp_granularity: Some(TimestampGranularity::Segment),
                                    ..Default::default()
                                },
                            ) {
                                Ok(res) => result_text = res.text,
                                Err(e) => {
                                    crate::log_debug(&format!("[transcribe] model={} inference failed: {e}", req.model_id));
                                    emit_request_error(&req, "err_transcription_failed");
                                    continue;
                                }
                            }
                        }
                        ActiveModel::Canary(model) => {
                            let lang = if model_settings.language == "auto" {
                                "en".to_string()
                            } else {
                                model_settings.language.clone()
                            };

                            match model.transcribe_with(
                                &req.samples,
                                &CanaryParams {
                                    language: Some(lang),
                                    use_pnc: true,
                                    use_itn: true,
                                    ..Default::default()
                                },
                            ) {
                                Ok(res) => result_text = res.text,
                                Err(e) => {
                                    crate::log_debug(&format!("[transcribe] model={} inference failed: {e}", req.model_id));
                                    emit_request_error(&req, "err_transcription_failed");
                                    continue;
                                }
                            }
                        }
                        ActiveModel::GigaAM(model) => {
                            match model.transcribe_with(
                                &req.samples,
                                &GigaAMParams {
                                    language: Some("ru".to_string()),
                                    ..Default::default()
                                },
                            ) {
                                Ok(res) => result_text = res.text,
                                Err(e) => {
                                    crate::log_debug(&format!("[transcribe] model={} inference failed: {e}", req.model_id));
                                    emit_request_error(&req, "err_transcription_failed");
                                    continue;
                                }
                            }
                        }
                        ActiveModel::Ggml { _model: _, session } => {
                            if let Some(mut stream) = active_stream.take() {
                                if let Ok(_update) = stream.finalize() {
                                    let final_t = stream.text().display();
                                    let final_committed = stream.text().committed;

                                    let is_mini = settings.overlay_skin == "mini";
                                    let is_streaming = settings.streaming_input && crate::paste::supports_live_typing();

                                    if is_mini && is_streaming && !live_typing_aborted {
                                        if final_committed.len() > last_typed_committed_len {
                                            let delta = &final_committed[last_typed_committed_len..];
                                            let target_hwnd = {
                                                let state_arc = app.state::<std::sync::Arc<std::sync::Mutex<crate::audio::AudioState>>>();
                                                let state = state_arc.inner().lock().unwrap();
                                                state.target_hwnd
                                            };
                                            let _ = crate::paste::type_text_delta(delta, target_hwnd);
                                            last_typed_committed_len = final_committed.len();
                                        }
                                    }

                                    if !final_t.trim().is_empty() {
                                        result_text = final_t;
                                    }
                                }
                            }
                            last_emitted_text.clear();
                            last_stream_emit_time = None;

                            if result_text.trim().is_empty() {
                                let mut options = transcribe_cpp::RunOptions::default();
                                if model_settings.language != "auto"
                                    && !model_settings.language.is_empty()
                                {
                                    options.language = Some(model_settings.language.clone());
                                }

                                match session.run(&req.samples, &options) {
                                    Ok(res) => result_text = res.text,
                                    Err(e) => {
                                        crate::log_debug(&format!("[transcribe] model={} inference failed: {e}", req.model_id));
                                        emit_request_error(&req, "err_transcription_failed");
                                        continue;
                                    }
                                }
                            }
                        }
                    }
                }

                if request_cancelled(&req) {
                    continue;
                }
                let text = result_text.trim().to_string();
                crate::log_debug(&format!("[transcribe] model={} result: characters={}, inference_seconds={:.2}", req.model_id, text.chars().count(), inference_start.elapsed().as_secs_f64()));

                if let Some(history_id) = req.is_retranscription {
                    if text.is_empty() {
                        let _ = app.emit(
                            "retranscription-error",
                            (history_id, "Error: err_speech_not_recognized".to_string()),
                        );
                    } else {
                        let _ = app.emit("retranscription-done", (history_id, text));
                    }
                    last_activity = std::time::Instant::now();
                    continue;
                }

                *DIAGNOSTIC_LAST_ACTIVITY.lock().unwrap() = std::time::Instant::now();

                let is_processing = {
                    let state_arc =
                        app.state::<std::sync::Arc<std::sync::Mutex<crate::audio::AudioState>>>();
                    let mut state = state_arc.inner().lock().unwrap();
                    let was_processing = state.is_processing;
                    state.is_processing = false;
                    was_processing
                };

                if is_processing {
                    if text.is_empty() {
                        let _ = app.emit(
                            "transcription-done",
                            "Error: err_speech_not_recognized".to_string(),
                        );
                        last_activity = std::time::Instant::now();
                        continue;
                    }

                    let settings = crate::settings::load_settings();
                    let is_mini_live = settings.overlay_skin == "mini"
                        && settings.streaming_input && crate::paste::supports_live_typing()
                        && was_streaming
                        && !live_typing_aborted;

                    let mut should_paste = !is_mini_live;
                    if let Some(main_win) = app.get_webview_window("main") {
                        if main_win.is_visible().unwrap_or(false)
                            && main_win.is_focused().unwrap_or(false)
                        {
                            crate::log_debug("[paste] insertion skipped: visible main window is focused");
                            should_paste = false;
                        }
                    }

                    let mut is_copy = false;
                    let mut paste_error = false;
                    if should_paste {
                        let target_hwnd = {
                            let state_arc = app.state::<std::sync::Arc<std::sync::Mutex<
                                crate::audio::AudioState,
                            >>>();
                            let state = state_arc.inner().lock().unwrap();
                            state.target_hwnd
                        };
                        match crate::paste::try_paste_text(&text, target_hwnd) {
                            Ok(copied) => is_copy = copied,
                            Err(error) => {
                                crate::log_debug(&format!("[paste] {error}"));
                                paste_error = true;
                            }
                        }
                    }

                    let (target_app_name, target_app_icon) = {
                        let state_arc = app
                            .state::<std::sync::Arc<std::sync::Mutex<crate::audio::AudioState>>>();
                        let state = state_arc.inner().lock().unwrap();
                        if let Some(app_info) = &state.app_info {
                            (app_info.title.clone(), app_info.icon_base64.clone())
                        } else {
                            ("Unknown".to_string(), "".to_string())
                        }
                    };

                    crate::history::add_record(
                        text.clone(),
                        req.model_id.clone(),
                        target_app_name,
                        target_app_icon,
                        req.samples,
                    );

                    let is_recording_now = {
                        let state_arc = app
                            .state::<std::sync::Arc<std::sync::Mutex<crate::audio::AudioState>>>();
                        let state = state_arc.inner().lock().unwrap();
                        state.is_recording
                    };

                    if !is_recording_now {
                        if paste_error {
                            let _ = app.emit("transcription-done", "Error: err_linux_paste");
                        } else if is_copy {
                            let _ = app.emit("transcription-done", format!("COPIED:{}", text));
                        } else {
                            let _ = app.emit("transcription-done", text);
                        }
                    }
                }
                last_activity = std::time::Instant::now();
            }
        }
    }
}
