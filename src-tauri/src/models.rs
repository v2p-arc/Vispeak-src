use futures_util::StreamExt;
use reqwest::Client;
use serde::Serialize;
use std::collections::{HashMap, HashSet};
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Emitter};
use tokio::io::AsyncWriteExt;

use crate::settings::{get_app_data_dir, load_settings};

#[derive(Serialize, Clone)]
#[serde(tag = "type", content = "langs")]
pub enum TranslationSupport {
    None,
    ToEnglishOnly,
    Pairs(&'static [&'static str]),
}

#[derive(Serialize)]
pub struct ModelInfo {
    pub id: String,
    pub name: String,
    pub size_mb: u32,
    pub is_downloaded: bool,
    pub is_active: bool,
    pub accuracy_rating: u8,
    pub speed_rating: u8,
    pub languages: u32,
    pub quantization: String,
    pub engine: String,
    pub supports_streaming: bool,
    pub translation: TranslationSupport,
}

pub struct ModelDef {
    pub id: &'static str,
    pub name: &'static str,
    pub size_mb: u32,
    pub accuracy_rating: u8,
    pub speed_rating: u8,
    pub languages: u32,
    pub quantization: &'static str,
    pub engine: &'static str,
    pub translation: TranslationSupport,
    pub files: &'static [(&'static str, &'static str)],
}

pub const MODELS: &[ModelDef] = &[
    ModelDef {
        id: "tiny",
        name: "Whisper Tiny",
        size_mb: 75,
        accuracy_rating: 1,
        speed_rating: 5,
        languages: 99,
        quantization: "FP16",
        engine: "whisper",
        translation: TranslationSupport::ToEnglishOnly,
        files: &[
            ("ggml-tiny.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-tiny.bin")
        ],
    },
    ModelDef {
        id: "base",
        name: "Whisper Base",
        size_mb: 142,
        accuracy_rating: 2,
        speed_rating: 4,
        languages: 99,
        quantization: "FP16",
        engine: "whisper",
        translation: TranslationSupport::ToEnglishOnly,
        files: &[
            ("ggml-base.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-base.bin")
        ],
    },
    ModelDef {
        id: "small",
        name: "Whisper Small",
        size_mb: 466,
        accuracy_rating: 3,
        speed_rating: 3,
        languages: 99,
        quantization: "FP16",
        engine: "whisper",
        translation: TranslationSupport::ToEnglishOnly,
        files: &[
            ("ggml-small.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-small.bin")
        ],
    },
    ModelDef {
        id: "medium",
        name: "Whisper Medium",
        size_mb: 540,
        accuracy_rating: 4,
        speed_rating: 2,
        languages: 99,
        quantization: "Q5_0",
        engine: "whisper",
        translation: TranslationSupport::ToEnglishOnly,
        files: &[
            ("ggml-medium-q5_0.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-medium-q5_0.bin")
        ],
    },
    ModelDef {
        id: "large-v3-turbo",
        name: "Whisper Large V3 Turbo",
        size_mb: 574,
        accuracy_rating: 5,
        speed_rating: 3,
        languages: 99,
        quantization: "Q5_0",
        engine: "whisper",
        translation: TranslationSupport::ToEnglishOnly,
        files: &[
            ("ggml-large-v3-turbo-q5_0.bin", "https://huggingface.co/ggerganov/whisper.cpp/resolve/main/ggml-large-v3-turbo-q5_0.bin")
        ],
    },
    ModelDef {
        id: "parakeet",
        name: "Parakeet TDT 0.6B v3",
        size_mb: 640,
        accuracy_rating: 4,
        speed_rating: 4,
        languages: 99,
        quantization: "INT8",
        engine: "onnx",
        translation: TranslationSupport::None,
        files: &[
            ("encoder-model.int8.onnx", "https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main/encoder-model.int8.onnx"),
            ("decoder_joint-model.int8.onnx", "https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main/decoder_joint-model.int8.onnx"),
            ("nemo128.onnx", "https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main/nemo128.onnx"),
            ("vocab.txt", "https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main/vocab.txt"),
        ],
    },
    ModelDef {
        id: "canary",
        name: "Canary 1B v2",
        size_mb: 980,
        accuracy_rating: 5,
        speed_rating: 2,
        languages: 4,
        quantization: "INT8",
        engine: "onnx",
        translation: TranslationSupport::Pairs(&["EN", "DE", "FR", "ES"]),
        files: &[
            ("encoder-model.int8.onnx", "https://huggingface.co/istupakov/canary-1b-v2-onnx/resolve/main/encoder-model.int8.onnx"),
            ("decoder-model.int8.onnx", "https://huggingface.co/istupakov/canary-1b-v2-onnx/resolve/main/decoder-model.int8.onnx"),
            ("nemo128.onnx", "https://huggingface.co/istupakov/parakeet-tdt-0.6b-v3-onnx/resolve/main/nemo128.onnx"),
            ("vocab.txt", "https://huggingface.co/istupakov/canary-1b-v2-onnx/resolve/main/vocab.txt"),
        ],
    },
    ModelDef {
        id: "gigaam",
        name: "GigaAM v3 E2E",
        size_mb: 220,
        accuracy_rating: 4,
        speed_rating: 4,
        languages: 1,
        quantization: "INT8",
        engine: "onnx",
        translation: TranslationSupport::None,
        files: &[
            ("model.int8.onnx", "https://huggingface.co/istupakov/gigaam-v3-onnx/resolve/main/v3_e2e_ctc.int8.onnx"),
            ("vocab.txt", "https://huggingface.co/istupakov/gigaam-v3-onnx/resolve/main/v3_e2e_ctc_vocab.txt"),
        ],
    },
    ModelDef {
        id: "gigaam-v3-e2e-rnnt",
        name: "GigaAM v3 E2E RNN-T",
        size_mb: 274,
        accuracy_rating: 5,
        speed_rating: 4,
        languages: 1,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("gigaam-v3-e2e-rnnt-Q8_0.gguf", "https://huggingface.co/handy-computer/gigaam-v3-e2e-rnnt-gguf/resolve/b9b68a835993df09018237a11d2a9b8c1925844d/gigaam-v3-e2e-rnnt-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "orukeet",
        name: "Orukeet 0.6B",
        size_mb: 740,
        accuracy_rating: 4,
        speed_rating: 4,
        languages: 25,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("orukeet-transcribe-cpp-Q8_0.gguf", "https://huggingface.co/oruk/orukeet/resolve/b59c13a733fce5cf193230d0fa317ee7f145a108/orukeet-transcribe-cpp-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "nemotron",
        name: "Nemotron 3.5 ASR 0.6B",
        size_mb: 716,
        accuracy_rating: 4,
        speed_rating: 4,
        languages: 40,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("nemotron-3.5-asr-streaming-0.6b-Q8_0.gguf", "https://huggingface.co/handy-computer/nemotron-3.5-asr-streaming-0.6b-gguf/resolve/main/nemotron-3.5-asr-streaming-0.6b-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "qwen3-asr-0.6b",
        name: "Qwen3-ASR 0.6B",
        size_mb: 850,
        accuracy_rating: 3,
        speed_rating: 4,
        languages: 30,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("Qwen3-ASR-0.6B-Q8_0.gguf", "https://huggingface.co/handy-computer/Qwen3-ASR-0.6B-gguf/resolve/28c66fba077f1359a42b52c55b618a24cdb6e0e7/Qwen3-ASR-0.6B-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "qwen3-asr-1.7b",
        name: "Qwen3-ASR 1.7B",
        size_mb: 2185,
        accuracy_rating: 4,
        speed_rating: 2,
        languages: 30,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("Qwen3-ASR-1.7B-Q8_0.gguf", "https://huggingface.co/handy-computer/Qwen3-ASR-1.7B-gguf/resolve/3555bd238a8572bbace3ebf60d23b036dc0a5dbe/Qwen3-ASR-1.7B-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "gigaam-v4-e2e-rnnt",
        name: "GigaAM v4 E2E RNN-T",
        size_mb: 255,
        accuracy_rating: 5,
        speed_rating: 5,
        languages: 2,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("gigaam-v4-e2e-rnnt-Q8_0.gguf", "https://huggingface.co/handy-computer/gigaam-v4-e2e-rnnt-gguf/resolve/442d9ac7b0e71f6db48ad8021600a51bf48509c8/gigaam-v4-e2e-rnnt-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "gigaam-multilingual-v2-e2e-rnnt",
        name: "GigaAM Multilingual v2",
        size_mb: 828,
        accuracy_rating: 5,
        speed_rating: 3,
        languages: 21,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("gigaam-multilingual-v2-e2e-rnnt-Q8_0.gguf", "https://huggingface.co/handy-computer/gigaam-multilingual-v2-e2e-rnnt-gguf/resolve/900498822f139362454a97a487a9e9778ca57b01/gigaam-multilingual-v2-e2e-rnnt-Q8_0.gguf"),
        ],
    },
    ModelDef {
        id: "parakeet-ultra",
        name: "Parakeet Ultra 0.6B",
        size_mb: 740,
        accuracy_rating: 5,
        speed_rating: 4,
        languages: 25,
        quantization: "Q8_0",
        engine: "ggml",
        translation: TranslationSupport::None,
        files: &[
            ("parakeet-ultra-Q8_0.gguf", "https://huggingface.co/handy-computer/parakeet-ultra-gguf/resolve/a1539be1b849ea7463b88343e5277b373d0c4ea9/parakeet-ultra-Q8_0.gguf"),
        ],
    },
];

pub fn supports_streaming(id: &str) -> bool {
    id == "nemotron"
}

pub fn get_models_dir() -> PathBuf {
    let mut path = get_app_data_dir();
    path.push("models");
    path
}

pub fn get_model_path(id: &str) -> PathBuf {
    let mut path = get_models_dir();
    path.push(id);
    path
}

const DOWNLOAD_MANIFEST: &str = ".download-complete.json";
// Sizes of the pinned Q8_0 revisions; legacy downloads may be truncated.
const QWEN_17B_BYTES: u64 = 2_185_030_624;
fn expected_model_size(id: &str) -> Option<u64> {
    match id {
        "qwen3-asr-0.6b" => Some(850_423_456),
        "qwen3-asr-1.7b" => Some(QWEN_17B_BYTES),
        "gigaam-v4-e2e-rnnt" => Some(255_076_352),
        "gigaam-multilingual-v2-e2e-rnnt" => Some(827_548_800),
        "parakeet-ultra" => Some(740_363_168),
        _ => None,
    }
}

pub fn is_model_downloaded(model: &ModelDef) -> bool {
    model_files_complete(model, &get_model_path(model.id))
}

pub fn model_load_error_code(model_id: &str) -> &'static str {
    match MODELS.iter().find(|m| m.id == model_id) {
        Some(model) if !is_model_downloaded(model) => "err_model_incomplete",
        _ => "err_load_failed",
    }
}

fn model_files_complete(model: &ModelDef, dir: &std::path::Path) -> bool {
    let manifest_path = dir.join(DOWNLOAD_MANIFEST);
    let manifest: Option<HashMap<String, u64>> = if manifest_path.exists() {
        let Ok(bytes) = fs::read(manifest_path) else {
            return false;
        };
        let Ok(sizes) = serde_json::from_slice(&bytes) else {
            return false;
        };
        Some(sizes)
    } else {
        None
    };
    model.files.iter().all(|(filename, _)| {
        let Ok(meta) = fs::metadata(dir.join(filename)) else {
            return false;
        };
        if !meta.is_file() || meta.len() == 0 {
            return false;
        }
        if expected_model_size(model.id).is_some_and(|size| meta.len() != size) {
            return false;
        }
        manifest
            .as_ref()
            .map_or(true, |sizes| sizes.get(*filename) == Some(&meta.len()))
    })
}

lazy_static::lazy_static! {
    static ref ACTIVE_DOWNLOADS: std::sync::Mutex<HashSet<String>> = std::sync::Mutex::new(HashSet::new());
}

struct DownloadGuard(String);
impl Drop for DownloadGuard {
    fn drop(&mut self) {
        ACTIVE_DOWNLOADS.lock().unwrap().remove(&self.0);
    }
}

#[tauri::command]
pub fn get_models() -> Vec<ModelInfo> {
    let settings = load_settings();
    let active_model = settings.active_model.unwrap_or_else(|| "".to_string());

    MODELS
        .iter()
        .map(|model| {
            let is_downloaded = is_model_downloaded(model);

            ModelInfo {
                id: model.id.to_string(),
                name: model.name.to_string(),
                size_mb: model.size_mb,
                is_downloaded,
                is_active: model.id == active_model,
                accuracy_rating: model.accuracy_rating,
                speed_rating: model.speed_rating,
                languages: model.languages,
                quantization: model.quantization.to_string(),
                engine: model.engine.to_string(),
                supports_streaming: supports_streaming(model.id),
                translation: model.translation.clone(),
            }
        })
        .collect()
}

#[derive(Clone, Serialize)]
struct DownloadProgress {
    id: String,
    progress: f32, // 0.0 to 100.0
}

#[tauri::command]
pub async fn download_model(app: AppHandle, id: String) -> Result<(), String> {
    let model = MODELS
        .iter()
        .find(|m| m.id == id)
        .ok_or("Model not found")?;

    {
        let mut active = ACTIVE_DOWNLOADS.lock().unwrap();
        if !active.insert(id.clone()) {
            return Err("Model download already in progress".to_string());
        }
    }
    let _guard = DownloadGuard(id.clone());
    let model_dir = get_model_path(&id);
    fs::create_dir_all(&model_dir).map_err(|e| e.to_string())?;

    let client = Client::new();
    let mut total_size: u64 = 0;
    let mut responses = Vec::new();

    // 1. Resolve sizes and initiate requests
    for &(filename, url) in model.files {
        let res = client.get(url).send().await.map_err(|e| e.to_string())?;
        if !res.status().is_success() {
            return Err(format!(
                "Download failed for {}: status {}",
                filename,
                res.status()
            ));
        }
        let size = res.content_length().unwrap_or(0);
        total_size += size;
        responses.push((filename, res));
    }

    // Final filenames are published only after every response finishes and its
    // length is verified. Interrupted downloads remain .part files.
    let mut downloaded: u64 = 0;
    let mut sizes = HashMap::new();
    for (filename, res) in responses {
        let expected = res.content_length();
        let part_path = model_dir.join(format!("{filename}.part"));
        let mut file = tokio::fs::File::create(&part_path)
            .await
            .map_err(|e| e.to_string())?;
        let mut file_size = 0_u64;
        let mut stream = res.bytes_stream();
        while let Some(chunk) = stream.next().await {
            let chunk = chunk.map_err(|e| e.to_string())?;
            file.write_all(&chunk).await.map_err(|e| e.to_string())?;
            file_size += chunk.len() as u64;
            downloaded += chunk.len() as u64;
            if total_size > 0 {
                let progress = ((downloaded as f64 / total_size as f64) * 100.0).min(99.9) as f32;
                let _ = app.emit(
                    "download-progress",
                    DownloadProgress {
                        id: id.clone(),
                        progress,
                    },
                );
            }
        }
        if file_size == 0
            || expected.is_some_and(|size| size != file_size)
            || (expected_model_size(model.id).is_some_and(|size| file_size != size))
        {
            return Err(format!("Incomplete download for {filename}: received {file_size} bytes, expected {expected:?}"));
        }
        file.sync_all().await.map_err(|e| e.to_string())?;
        sizes.insert(filename.to_string(), file_size);
    }
    for &(filename, _) in model.files {
        tokio::fs::rename(
            model_dir.join(format!("{filename}.part")),
            model_dir.join(filename),
        )
        .await
        .map_err(|e| e.to_string())?;
    }
    let manifest_part = model_dir.join(format!("{DOWNLOAD_MANIFEST}.part"));
    tokio::fs::write(
        &manifest_part,
        serde_json::to_vec(&sizes).map_err(|e| e.to_string())?,
    )
    .await
    .map_err(|e| e.to_string())?;
    tokio::fs::rename(manifest_part, model_dir.join(DOWNLOAD_MANIFEST))
        .await
        .map_err(|e| e.to_string())?;
    let _ = app.emit(
        "download-progress",
        DownloadProgress {
            id,
            progress: 100.0,
        },
    );
    Ok(())
}

#[tauri::command]
pub fn delete_model(id: String) -> Result<(), String> {
    let path = get_model_path(&id);
    if path.exists() {
        std::fs::remove_dir_all(path).map_err(|e| e.to_string())?;
    }

    let mut settings = load_settings();
    if let Some(active) = &settings.active_model {
        if active == &id {
            settings.active_model = None;
            let _ = crate::settings::save_settings(&settings);
        }
    }
    Ok(())
}

#[cfg(test)]
mod download_tests {
    use super::*;

    #[test]
    fn partial_and_truncated_model_files_are_not_ready() {
        let dir =
            std::env::temp_dir().join(format!("vispeak-download-test-{}", std::process::id()));
        fs::create_dir_all(&dir).unwrap();
        let model = MODELS.iter().find(|m| m.id == "qwen3-asr-1.7b").unwrap();
        let path = dir.join(model.files[0].0);
        let part = dir.join(format!("{}.part", model.files[0].0));
        let file = fs::File::create(&part).unwrap();
        file.set_len(QWEN_17B_BYTES).unwrap();
        assert!(!model_files_complete(model, &dir));
        fs::rename(&part, &path).unwrap();
        assert!(model_files_complete(model, &dir));
        file.set_len(736_539_471).unwrap();
        assert!(!model_files_complete(model, &dir));
        file.set_len(QWEN_17B_BYTES).unwrap();
        let manifest = dir.join(DOWNLOAD_MANIFEST);
        fs::write(
            &manifest,
            serde_json::to_vec(&HashMap::from([(model.files[0].0, QWEN_17B_BYTES)])).unwrap(),
        )
        .unwrap();
        assert!(model_files_complete(model, &dir));
        file.set_len(QWEN_17B_BYTES - 1).unwrap();
        assert!(!model_files_complete(model, &dir));
        fs::write(manifest, b"incomplete manifest").unwrap();
        file.set_len(QWEN_17B_BYTES).unwrap();
        assert!(!model_files_complete(model, &dir));
        drop(file);
        fs::remove_dir_all(dir).unwrap();
    }
}
