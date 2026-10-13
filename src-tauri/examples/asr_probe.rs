//! Run a downloaded model without the UI, reporting timings without exposing text.
//! cargo run --release --example asr_probe -- <parakeet|whisper|ggml> <model-path> <16k-mono.wav>
use std::{error::Error, path::Path, time::Instant};
use transcribe_rs::onnx::{parakeet::ParakeetModel, Quantization};
use whisper_rs::{FullParams, SamplingStrategy, WhisperContext, WhisperContextParameters};
#[path = "../src/inference_control.rs"]
mod inference_control;

fn main() -> Result<(), Box<dyn Error>> {
    let args: Vec<String> = std::env::args().collect();
    if args.len() != 4 {
        return Err("usage: asr_probe <parakeet|whisper|ggml> <model-path> <16k-mono.wav>".into());
    }
    let mut reader = hound::WavReader::open(&args[3])?;
    let spec = reader.spec();
    if spec.channels != 1 || spec.sample_rate != 16000 {
        return Err("audio must be mono, 16000 Hz".into());
    }
    let samples: Vec<f32> = reader
        .samples::<i16>()
        .map(|s| s.map(|v| v as f32 / 32768.0))
        .collect::<Result<_, _>>()?;
    eprintln!("audio_seconds={:.2}", samples.len() as f64 / 16000.0);
    let start = Instant::now();
    match args[1].as_str() {
        "ggml" => {
            eprintln!("loading ggml");
            let model = transcribe_cpp::Model::load(&args[2])?;
            let mut session = model.session()?;
            eprintln!("load_seconds={:.2}", start.elapsed().as_secs_f64());
            let start = Instant::now();
            let result = session.run(&samples, &Default::default())?;
            eprintln!("inference_seconds={:.2}, characters={}", start.elapsed().as_secs_f64(), result.text.chars().count());
        }
        "parakeet" => {
            eprintln!("loading parakeet");
            let mut model = ParakeetModel::load(Path::new(&args[2]), &Quantization::Int8)?;
            eprintln!("load_seconds={:.2}", start.elapsed().as_secs_f64());
            let start = Instant::now();
            let result = model.transcribe_with(&samples, &Default::default())?;
            eprintln!(
                "inference_seconds={:.2}, characters={}",
                start.elapsed().as_secs_f64(),
                result.text.chars().count()
            );
        }
        "whisper" => {
            eprintln!("loading whisper");
            let mut context_params = WhisperContextParameters::default();
            context_params.flash_attn(std::env::var_os("VISPEAK_PROBE_FLASH_ATTN").is_some());
            let model = WhisperContext::new_with_params(&args[2], context_params)?;
            eprintln!("load_seconds={:.2}", start.elapsed().as_secs_f64());
            let mut state = model.create_state()?;
            let mut params = FullParams::new(SamplingStrategy::Greedy { best_of: 1 });
            params.set_language(Some("auto"));
            params.set_n_threads(num_cpus::get_physical().max(1) as i32);
            params.set_print_special(false);
            params.set_print_progress(false);
            params.set_print_realtime(false);
            params.set_print_timestamps(false);
            let mut abort = inference_control::WhisperAbort::new(
                inference_control::generation(),
                samples.len(),
            );
            unsafe {
                params.set_abort_callback(Some(inference_control::whisper_abort));
                params.set_abort_callback_user_data(
                    (&mut abort as *mut inference_control::WhisperAbort).cast(),
                );
                params.set_start_encoder_callback(Some(inference_control::whisper_encoder_begin));
                params.set_start_encoder_callback_user_data(
                    (&mut abort as *mut inference_control::WhisperAbort).cast(),
                );
            }
            if let Ok(ms) = std::env::var("VISPEAK_PROBE_CANCEL_AFTER_MS") {
                let ms: u64 = ms.parse()?;
                std::thread::spawn(move || {
                    std::thread::sleep(std::time::Duration::from_millis(ms));
                    inference_control::cancel();
                });
            }
            let start = Instant::now();
            if let Err(e) = state.full(params, &samples) {
                eprintln!(
                    "inference_seconds={:.2}, cancelled={}, timed_out={}",
                    start.elapsed().as_secs_f64(),
                    abort.cancelled(),
                    abort.timed_out()
                );
                return Err(e.into());
            }
            if abort.cancelled() || abort.timed_out() {
                eprintln!(
                    "inference_seconds={:.2}, cancelled={}, timed_out={}",
                    start.elapsed().as_secs_f64(),
                    abort.cancelled(),
                    abort.timed_out()
                );
                return Err("inference interrupted".into());
            }
            let mut characters = 0;
            for i in 0..state.full_n_segments() {
                if let Some(segment) = state.get_segment(i) {
                    characters += segment.to_str()?.chars().count();
                }
            }
            eprintln!(
                "inference_seconds={:.2}, characters={characters}",
                start.elapsed().as_secs_f64()
            );
        }
        _ => return Err("unsupported engine".into()),
    }
    Ok(())
}
