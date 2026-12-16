export type ModelTag =
  | 'Recommended'
  | 'Punctuation'
  | 'RU + EN'
  | 'Russian'
  | 'Multilingual'
  | 'LowEnd'
  | 'MaxQuality'

export type ModelFilterId = 'recommended' | 'ru-en' | 'multilingual' | 'low-end' | 'all'

export type TranslationSupport = 'none' | 'to-en' | 'pairs'

export type ModelEngine = 'ggml' | 'onnx' | 'whisper'

export interface VispeakModel {
  id: string
  name: string
  sizeMb: number
  accuracyRating: 1 | 2 | 3 | 4 | 5
  speedRating: 1 | 2 | 3 | 4 | 5
  languages: number
  quantization: string
  engine: ModelEngine
  engineLabel: string
  supportsStreaming: boolean
  translation: TranslationSupport
  recommended: boolean
  tags: ModelTag[]
  description: {
    ru: string
    en: string
  }
}

export const VISPEAK_MODELS: VispeakModel[] = [
  {
    id: 'gigaam-v4-e2e-rnnt',
    name: 'GigaAM v4 E2E RNN-T',
    sizeMb: 255,
    accuracyRating: 5,
    speedRating: 5,
    languages: 2,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF / Zapformer',
    supportsStreaming: false,
    translation: 'none',
    recommended: true,
    tags: ['Recommended', 'RU + EN', 'Punctuation'],
    description: {
      ru: 'Русский и английский с пунктуацией, регистром и нормализацией чисел. Новая быстрая архитектура Zapformer (RNN-T).',
      en: 'Russian and English with punctuation, capitalization and number normalization. Fast Zapformer architecture (RNN-T).',
    },
  },
  {
    id: 'gigaam-multilingual-v2-e2e-rnnt',
    name: 'GigaAM Multilingual v2',
    sizeMb: 828,
    accuracyRating: 5,
    speedRating: 3,
    languages: 21,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF / Zapformer',
    supportsStreaming: false,
    translation: 'none',
    recommended: true,
    tags: ['Recommended', 'Multilingual', 'Punctuation'],
    description: {
      ru: '21 язык, включая русский, английский, языки Европы и СНГ. Архитектура Zapformer с пунктуацией и автоопределением языка.',
      en: '21 languages, including Russian, English, European and CIS languages. Zapformer architecture with punctuation and auto language detection.',
    },
  },
  {
    id: 'parakeet-ultra',
    name: 'Parakeet Ultra 0.6B',
    sizeMb: 740,
    accuracyRating: 5,
    speedRating: 4,
    languages: 25,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '25 европейских языков, включая русский. Улучшенная версия Parakeet v3 от Moondream с пунктуацией и автоопределением языка.',
      en: '25 European languages, including Russian. Post-trained Parakeet v3 by Moondream with punctuation and automatic language detection.',
    },
  },
  {
    id: 'orukeet',
    name: 'Orukeet 0.6B',
    sizeMb: 740,
    accuracyRating: 4,
    speedRating: 4,
    languages: 25,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '25 языков, включая русский. Модель на основе Parakeet v3 с пунктуацией и автоматическим определением языка.',
      en: '25 languages, including Russian. Built on Parakeet v3 with punctuation and automatic language detection.',
    },
  },
  {
    id: 'gigaam-v3-e2e-rnnt',
    name: 'GigaAM v3 E2E RNN-T',
    sizeMb: 274,
    accuracyRating: 5,
    speedRating: 4,
    languages: 1,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Russian', 'Punctuation'],
    description: {
      ru: 'Русская речь с пунктуацией, регистром и нормализацией чисел. Альтернатива GigaAM E2E CTC с декодером RNN-T.',
      en: 'Russian speech with punctuation, capitalization and number normalization. An alternative to GigaAM E2E CTC with an RNN-T decoder.',
    },
  },
  {
    id: 'gigaam',
    name: 'GigaAM v3 E2E',
    sizeMb: 220,
    accuracyRating: 4,
    speedRating: 4,
    languages: 1,
    quantization: 'INT8',
    engine: 'onnx',
    engineLabel: 'ONNX Runtime',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Russian', 'Punctuation'],
    description: {
      ru: 'Лучшая для русского языка.',
      en: 'Best for Russian language.',
    },
  },
  {
    id: 'parakeet',
    name: 'Parakeet TDT 0.6B v3',
    sizeMb: 640,
    accuracyRating: 4,
    speedRating: 4,
    languages: 99,
    quantization: 'INT8',
    engine: 'onnx',
    engineLabel: 'ONNX Runtime',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual'],
    description: {
      ru: 'Мультиязычная модель с автоопределением языка. Быстрая и эффективная.',
      en: 'Multilingual model with auto-detection. Fast and efficient.',
    },
  },
  {
    id: 'canary',
    name: 'Canary 1B v2',
    sizeMb: 980,
    accuracyRating: 5,
    speedRating: 2,
    languages: 4,
    quantization: 'INT8',
    engine: 'onnx',
    engineLabel: 'ONNX Runtime',
    supportsStreaming: false,
    translation: 'pairs',
    recommended: false,
    tags: ['Multilingual'],
    description: {
      ru: 'Самая точная мультиязычная модель (требуется выбор языка).',
      en: 'Most accurate multilingual model (requires language selection).',
    },
  },
  {
    id: 'nemotron',
    name: 'Nemotron 3.5 ASR 0.6B',
    sizeMb: 716,
    accuracyRating: 4,
    speedRating: 4,
    languages: 40,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF / Streaming',
    supportsStreaming: true,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: 'Качественная мультиязычная модель от NVIDIA (40 языков).',
      en: 'High-quality multilingual model from NVIDIA (40 languages).',
    },
  },
  {
    id: 'qwen3-asr-0.6b',
    name: 'Qwen3-ASR 0.6B',
    sizeMb: 850,
    accuracyRating: 3,
    speedRating: 4,
    languages: 30,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '30 языков, включая русский. Компактная версия Qwen3-ASR: требует меньше памяти и быстрее 1.7B, но может хуже распознавать специальные термины.',
      en: '30 languages, including Russian. Compact Qwen3-ASR variant: uses less memory and runs faster than 1.7B, but may handle technical terms less accurately.',
    },
  },
  {
    id: 'qwen3-asr-1.7b',
    name: 'Qwen3-ASR 1.7B',
    sizeMb: 2185,
    accuracyRating: 4,
    speedRating: 2,
    languages: 30,
    quantization: 'Q8_0',
    engine: 'ggml',
    engineLabel: 'GGUF',
    supportsStreaming: false,
    translation: 'none',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '30 языков, включая русский. Более точная версия Qwen3-ASR; требует больше памяти и времени на распознавание, чем 0.6B.',
      en: '30 languages, including Russian. More accurate Qwen3-ASR variant; needs more memory and transcription time than 0.6B.',
    },
  },
  {
    id: 'large-v3-turbo',
    name: 'Whisper Large V3 Turbo',
    sizeMb: 574,
    accuracyRating: 5,
    speedRating: 3,
    languages: 99,
    quantization: 'Q5_0',
    engine: 'whisper',
    engineLabel: 'whisper.cpp',
    supportsStreaming: false,
    translation: 'to-en',
    recommended: false,
    tags: ['MaxQuality', 'Multilingual', 'Punctuation'],
    description: {
      ru: '809M параметров. Максимальное качество при высокой скорости (Turbo).',
      en: '809M parameters. Maximum quality with high speed (Turbo).',
    },
  },
  {
    id: 'medium',
    name: 'Whisper Medium',
    sizeMb: 540,
    accuracyRating: 4,
    speedRating: 2,
    languages: 99,
    quantization: 'Q5_0',
    engine: 'whisper',
    engineLabel: 'whisper.cpp',
    supportsStreaming: false,
    translation: 'to-en',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '769M параметров. Баланс высокого качества и приемлемой скорости.',
      en: '769M parameters. Balance of high quality and acceptable speed.',
    },
  },
  {
    id: 'small',
    name: 'Whisper Small',
    sizeMb: 466,
    accuracyRating: 3,
    speedRating: 3,
    languages: 99,
    quantization: 'FP16',
    engine: 'whisper',
    engineLabel: 'whisper.cpp',
    supportsStreaming: false,
    translation: 'to-en',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '244M параметров. Высокая точность, рекомендуется для большинства ПК.',
      en: '244M parameters. High accuracy, recommended for most PCs.',
    },
  },
  {
    id: 'base',
    name: 'Whisper Base',
    sizeMb: 142,
    accuracyRating: 2,
    speedRating: 4,
    languages: 99,
    quantization: 'FP16',
    engine: 'whisper',
    engineLabel: 'whisper.cpp',
    supportsStreaming: false,
    translation: 'to-en',
    recommended: false,
    tags: ['Multilingual', 'Punctuation'],
    description: {
      ru: '74M параметров. Хороший баланс скорости и качества для базовых задач.',
      en: '74M parameters. Good balance of speed and accuracy for basic tasks.',
    },
  },
  {
    id: 'tiny',
    name: 'Whisper Tiny',
    sizeMb: 75,
    accuracyRating: 1,
    speedRating: 5,
    languages: 99,
    quantization: 'FP16',
    engine: 'whisper',
    engineLabel: 'whisper.cpp',
    supportsStreaming: false,
    translation: 'to-en',
    recommended: false,
    tags: ['LowEnd', 'Multilingual', 'Punctuation'],
    description: {
      ru: '39M параметров. Самая быстрая модель, подходит для слабых ПК.',
      en: '39M parameters. Fastest model, suitable for low-end PCs.',
    },
  },
]

const RU_EN_FOCUS_IDS = new Set([
  'gigaam-v4-e2e-rnnt',
  'gigaam-multilingual-v2-e2e-rnnt',
  'parakeet-ultra',
  'orukeet',
  'gigaam-v3-e2e-rnnt',
  'gigaam',
])

export function filterModels(filter: ModelFilterId): VispeakModel[] {
  switch (filter) {
    case 'recommended':
      return VISPEAK_MODELS.filter((m) => m.recommended)
    case 'ru-en':
      return VISPEAK_MODELS.filter((m) => RU_EN_FOCUS_IDS.has(m.id))
    case 'multilingual':
      return VISPEAK_MODELS.filter((m) => m.languages >= 20)
    case 'low-end':
      return VISPEAK_MODELS.filter((m) => m.sizeMb <= 300)
    case 'all':
      return VISPEAK_MODELS
  }
}

export function getModelFilterCounts(): Record<ModelFilterId, number> {
  return {
    recommended: filterModels('recommended').length,
    'ru-en': filterModels('ru-en').length,
    multilingual: filterModels('multilingual').length,
    'low-end': filterModels('low-end').length,
    all: VISPEAK_MODELS.length,
  }
}
