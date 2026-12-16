import type { ModelFilterId, ModelTag } from './models-data'
import type { DetectedOs, DownloadTabId } from './os-detect'

export type Locale = 'ru' | 'en'

export type TargetAppId = 'vscode' | 'telegram' | 'notes'
export type OverlaySkinId = 'full' | 'compact' | 'mini'
export type EqualizerStyleId = 'spectrum' | 'spectrum_wave' | 'neon_threads' | 'particles'

export interface SiteDictionary {
  locale: Locale
  nav: {
    demo: string
    models: string
    privacy: string
    download: string
    themeToLight: string
    themeToDark: string
    switchLangLabel: string
    switchLangHref: string
    downloadCta: string
  }
  hero: {
    headline: string
    subheadline: string
    primaryCtaByOs: Record<DetectedOs, string>
    secondaryCta: string
    macosNotice: string
    metaBadges: string[]
    workbench: {
      hotkeyHint: string
      hotkeyPressed: string
      clipboardRestored: string
      pauseLoop: string
      resumeLoop: string
      triggerIdle: string
      triggerRecording: string
      triggerProcessing: string
      cancelLabel: string
      statusReady: string
      statusRecording: string
      statusProcessing: string
      statusPasted: string
      skinLabel: string
      equalizerLabel: string
      accentLabel: string
      skins: Record<OverlaySkinId, string>
      equalizers: Record<EqualizerStyleId, string>
      accents: {
        orange: string
        white: string
        black: string
      }
      apps: Record<
        TargetAppId,
        {
          name: string
          windowTitle: string
          existingText: string
          dictatedText: string
          placeholder: string
        }
      >
    }
  }
  howItWorks: {
    heading: string
    subtitle: string
    steps: {
      number: string
      title: string
      description: string
      detail: string
    }[]
  }
  craft: {
    heading: string
    subtitle: string
    items: {
      title: string
      description: string
      meta: string
    }[]
    insertionMethodsTitle: string
    insertionMethods: string[]
  }
  models: {
    heading: string
    subtitle: string
    filters: Record<ModelFilterId, string>
    tags: Record<ModelTag, string>
    speedLabel: string
    accuracyLabel: string
    languagesUnit: string
    sizeUnit: string
    streamingBadge: string
    translationEnBadge: string
    translationPairsBadge: string
    downloadNote: string
  }
  privacy: {
    heading: string
    subtitle: string
    cloudHeader: string
    vispeakHeader: string
    diagram: {
      cloudFlowTitle: string
      cloudFlowBadge: string
      localFlowTitle: string
      localFlowBadge: string
      micLabel: string
      serverLabel: string
      localEngineLabel: string
    }
    rows: {
      label: string
      cloud: string
      vispeak: string
    }[]
    pathsTitle: string
    windowsPathLabel: string
    linuxPathLabel: string
    networkNote: string
  }
  download: {
    heading: string
    subtitle: string
    versionPrefix: string
    fallbackNotice: string
    tabs: Record<DownloadTabId, string>
    windows: {
      primaryTitle: string
      primaryDesc: string
      primaryBtn: string
      secondaryTitle: string
      secondaryDesc: string
      secondaryBtn: string
      uacNote: string
    }
    linux: {
      ubuntuLabel: string
      debianLabel: string
      fedoraLabel: string
      downloadBtn: string
      commandHint: string
      copyBtn: string
      copiedBtn: string
      waylandNote: string
    }
    updatesTitle: string
    updatesDesc: string
    limitationsTitle: string
    limitations: string[]
    allReleasesLink: string
  }
  support: {
    heading: string
    description: string
    boostyLabel: string
    boostyUrl: string
    dalinkLabel: string
    dalinkUrl: string
  }
  footer: {
    versionLabel: string
    releasesLabel: string
    licenseNote: string
    portfolioLabel: string
    portfolioUrl: string
    langSwitchLabel: string
    langSwitchHref: string
  }
}

const RU_DICTIONARY: SiteDictionary = {
  locale: 'ru',
  nav: {
    demo: 'Демо',
    models: 'Модели',
    privacy: 'Приватность',
    download: 'Скачать',
    themeToLight: 'Светлая тема',
    themeToDark: 'Тёмная тема',
    switchLangLabel: 'EN',
    switchLangHref: '/en',
    downloadCta: 'Скачать',
  },
  hero: {
    headline: 'Офлайн-диктовка, которая работает в любом окне.',
    subheadline:
      'Нажмите Ctrl+Space, произнесите текст — локальная нейросеть распознает речь без облака и вставит готовый результат туда, где стоит курсор.',
    primaryCtaByOs: {
      windows: 'Скачать для Windows',
      'ubuntu-debian': 'Скачать .deb для Linux',
      fedora: 'Скачать .rpm для Fedora',
      macos: 'Смотреть сборки (Win / Linux)',
      unknown: 'Скачать Vispeak',
    },
    secondaryCta: 'Релизы на GitHub',
    macosNotice: 'Поддерживаются только Windows 10/11 и Linux (x86_64). Версии для macOS нет.',
    metaBadges: ['Windows 10/11 и Linux x86_64', '16 локальных моделей', '0 ₽ · без телеметрии'],
    workbench: {
      hotkeyHint: 'Нажмите Ctrl+Space или кнопку ниже',
      hotkeyPressed: 'Ctrl + Space',
      clipboardRestored: 'Вставлено · буфер восстановлен',
      pauseLoop: 'Пауза анимации',
      resumeLoop: 'Продолжить анимацию',
      triggerIdle: 'Начать диктовку',
      triggerRecording: 'Остановить запись',
      triggerProcessing: 'Распознавание…',
      cancelLabel: 'Esc — отмена',
      statusReady: 'Готов к записи',
      statusRecording: 'Слушаю микрофон…',
      statusProcessing: 'GigaAM v4 распознаёт…',
      statusPasted: 'Вставлено в активное окно',
      skinLabel: 'Индикатор',
      equalizerLabel: 'Эквалайзер',
      accentLabel: 'Акцент',
      skins: {
        full: 'Полный',
        compact: 'Компактный',
        mini: 'У курсора',
      },
      equalizers: {
        spectrum: 'Спектр',
        spectrum_wave: 'Спектр-волна',
        neon_threads: 'Нити-неон',
        particles: 'Частицы',
      },
      accents: {
        orange: 'Оранжевый',
        white: 'Белый',
        black: 'Чёрный',
      },
      apps: {
        vscode: {
          name: 'VS Code',
          windowTitle: 'release_notes.md — Visual Studio Code',
          existingText: '## Что нового\n\n',
          dictatedText:
            'Добавлена модель GigaAM v4 E2E RNN-T с пунктуацией и поддержкой русского и английского языков.',
          placeholder: 'Нажмите Ctrl+Space для вставки в редактор…',
        },
        telegram: {
          name: 'Telegram',
          windowTitle: 'Рабочий чат — Telegram',
          existingText: '',
          dictatedText:
            'Созвон перенесли на 15:30, сборку под Windows и Fedora уже загрузили в релиз.',
          placeholder: 'Нажмите Ctrl+Space, чтобы надиктовать сообщение…',
        },
        notes: {
          name: 'Заметки',
          windowTitle: 'Идеи к релизу.txt — Блокнот',
          existingText: 'План на сегодня:\n1. Проверить автообновление.\n2. ',
          dictatedText: 'Выгружать модель из памяти через 5 минут простоя для экономии RAM.',
          placeholder: 'Поставьте курсор и запустите диктовку…',
        },
      },
    },
  },
  howItWorks: {
    heading: 'Три шага без лишних переключений',
    subtitle: 'Оверлей не забирает фокус ввода — курсор остаётся в вашей программе.',
    steps: [
      {
        number: '01',
        title: 'Глобальная горячая клавиша',
        description:
          'Работает из любого приложения по Ctrl+Space в режиме удержания или переключения. При записи может приглушать музыку и видео.',
        detail: 'Windows · X11 · Wayland Portal',
      },
      {
        number: '02',
        title: 'Локальное распознавание',
        description:
          'Захват строго 16 кГц моно, детектор речи Silero VAD отсекает тишину, а выбранная модель расшифровывает голос в отдельном потоке.',
        detail: '16 kHz · Silero VAD · Offline',
      },
      {
        number: '03',
        title: 'Точная вставка в окно',
        description:
          'Результат сразу попадает в активное поле, а прежнее содержимое буфера обмена аккуратно восстанавливается через 300 мс.',
        detail: '5 способов вставки + история',
      },
    ],
  },
  craft: {
    heading: 'Собрано для ежедневной работы',
    subtitle: 'Реальные инструменты настройки из десктопного приложения на Rust и Tauri 2.',
    items: [
      {
        title: 'Три вида оверлея и 4 эквалайзера',
        description:
          'Полная панель с кнопкой отмены, компактная плашка или мини-индикатор прямо над текстовым курсором. Стили: Спектр, Спектр-волна, Нити-неон и Частицы.',
        meta: 'Canvas HiDPI',
      },
      {
        title: 'Автовыгрузка модели из RAM',
        description:
          'Когда вы не диктуете 1, 5 или 15 минут, Vispeak освобождает оперативную память и мгновенно подгружает модель при следующем нажатии.',
        meta: '0 / 1 / 5 / 15 мин',
      },
      {
        title: 'Локальная история и перераспознавание',
        description:
          'До 10 последних диктовок хранятся на вашем диске: запись можно прослушать, скопировать, вставить повторно или прогнать через другую модель.',
        meta: 'Полный контроль хранения',
      },
      {
        title: 'Контекстная подсказка терминов',
        description:
          'Укажите специфические слова, имена или стек (например: React, Tauri, Rust) — модели точнее распознают профессиональную лексику.',
        meta: 'Initial Prompt',
      },
    ],
    insertionMethodsTitle: '5 способов доставки текста в любые программы и терминалы',
    insertionMethods: [
      'Вставка (Ctrl+V)',
      'Без форматирования (Ctrl+Shift+V)',
      'Shift+Insert',
      'Посимвольный ввод',
      'Только в буфер',
    ],
  },
  models: {
    heading: '16 локальных моделей под любое железо',
    subtitle:
      'Модели не входят в установщик — вы скачиваете с Hugging Face только те, что нужны именно вам.',
    filters: {
      recommended: 'Рекомендуемые',
      'ru-en': 'RU + EN',
      multilingual: 'Мультиязычные',
      'low-end': 'Для слабых ПК',
      all: 'Все модели',
    },
    tags: {
      Recommended: 'Рекомендуемая',
      Punctuation: 'Пунктуация',
      'RU + EN': 'RU + EN',
      Russian: 'Русский язык',
      Multilingual: 'Мультиязычная',
      LowEnd: 'Для слабых ПК',
      MaxQuality: 'Макс. качество',
    },
    speedLabel: 'Скорость',
    accuracyLabel: 'Точность',
    languagesUnit: 'яз.',
    sizeUnit: 'МБ',
    streamingBadge: 'Live Text (поток)',
    translationEnBadge: 'Перевод → EN',
    translationPairsBadge: 'Перевод ⇄',
    downloadNote: 'Скачивается из интерфейса приложения с Hugging Face только по вашему нажатию.',
  },
  privacy: {
    heading: 'Ваш голос не уходит в сеть',
    subtitle: 'Никакой телеметрии, аналитики и платных тарифов за минуты речи.',
    cloudHeader: 'Облачная диктовка',
    vispeakHeader: 'Vispeak (локально)',
    diagram: {
      cloudFlowTitle: 'Облачный путь',
      cloudFlowBadge: 'Аудио уходит в сеть',
      localFlowTitle: 'Контур Vispeak',
      localFlowBadge: '0 байт наружу',
      micLabel: 'Микрофон',
      serverLabel: 'Сервер',
      localEngineLabel: 'Локальный CPU',
    },
    rows: [
      {
        label: 'Передача аудио',
        cloud: 'Записи отправляются на сторонние серверы',
        vispeak: '0 байт аудио покидает компьютер',
      },
      {
        label: 'Подписка и лимиты',
        cloud: 'Ежемесячная оплата или лимит минут',
        vispeak: '0 ₽ навсегда, без ограничений по времени',
      },
      {
        label: 'Регистрация',
        cloud: 'Нужен аккаунт и привязка карты',
        vispeak: 'Без аккаунтов и авторизации',
      },
      {
        label: 'Работа без интернета',
        cloud: 'Не работает в офлайне',
        vispeak: 'Полностью автономно после загрузки модели',
      },
      {
        label: 'Сетевые обращения',
        cloud: 'Постоянный трафик при каждой фразе',
        vispeak: 'Только проверка обновлений (GitHub) и скачивание моделей по клику',
      },
    ],
    pathsTitle: 'Где хранится локальная история диктовок',
    windowsPathLabel: 'Windows',
    linuxPathLabel: 'Linux',
    networkNote: 'Лимит истории настраивается (0, 5 или 10 записей) и очищается в один клик.',
  },
  download: {
    heading: 'Установить Vispeak',
    subtitle: 'Подписанные установщики для Windows 10/11 и Linux x86_64 со встроенным автообновлением.',
    versionPrefix: 'Актуальный релиз:',
    fallbackNotice: 'Показаны ссылки на последний релиз на GitHub Releases.',
    tabs: {
      windows: 'Windows 10/11',
      'ubuntu-debian': 'Ubuntu / Debian',
      fedora: 'Fedora 44',
    },
    windows: {
      primaryTitle: 'Установщик NSIS (.exe)',
      primaryDesc: 'Рекомендуемый вариант для Windows 10 и 11 (x86_64). Устанавливается в Program Files.',
      primaryBtn: 'Скачать .exe',
      secondaryTitle: 'Пакет MSI (.msi)',
      secondaryDesc: 'Альтернативный установщик для корпоративных и тихих сценариев установки.',
      secondaryBtn: 'Скачать .msi',
      uacNote:
        'Начиная с v1.5.0 установка и обновление запрашивают права администратора (UAC). Настройки и модели хранятся в %LOCALAPPDATA%\\app.vispeak.',
    },
    linux: {
      ubuntuLabel: 'Ubuntu 24.04+',
      debianLabel: 'Debian 13+',
      fedoraLabel: 'Fedora 44',
      downloadBtn: 'Скачать пакет',
      commandHint: 'Команда установки в папке с загруженным пакетом:',
      copyBtn: 'Копировать',
      copiedBtn: 'Скопировано',
      waylandNote:
        'На Wayland подтвердите системные порталы GlobalShortcuts и RemoteDesktop при первом запуске. Потоковый ввод (Live Text) на Wayland недоступен.',
    },
    updatesTitle: 'Подписанные автообновления',
    updatesDesc:
      'Windows, Ubuntu/Debian DEB и Fedora RPM проверяют обновления в настройках и ставят только подписанные релизы с GitHub.',
    limitationsTitle: 'Честные ограничения',
    limitations: [
      'Только архитектура x86_64. Сборки для macOS и ARM нет.',
      'Linux-версия протестирована на Fedora 44 KDE (Wayland) и собрана под Ubuntu 24.04+ и Debian 13+.',
      'Модели распознавания скачиваются отдельно внутри приложения после установки.',
    ],
    allReleasesLink: 'Все релизы и контрольные суммы на GitHub',
  },
  support: {
    heading: 'Поддержать разработку',
    description:
      'Vispeak развивается одним автором и распространяется бесплатно. Если приложение экономит вам время каждый день, проект можно поддержать.',
    boostyLabel: 'Поддержать на Boosty',
    boostyUrl: 'https://boosty.to/v2p/donate',
    dalinkLabel: 'Поддержать через DaLink',
    dalinkUrl: 'https://dalink.to/v2p',
  },
  footer: {
    versionLabel: 'Релиз',
    releasesLabel: 'GitHub Releases',
    licenseNote: '© 2026 V2P | Vladimir Puchnin. Все права защищены.',
    portfolioLabel: 'Портфолио автора (v2p.su)',
    portfolioUrl: 'https://v2p.su/',
    langSwitchLabel: 'English',
    langSwitchHref: '/en',
  },
}

const EN_DICTIONARY: SiteDictionary = {
  locale: 'en',
  nav: {
    demo: 'Demo',
    models: 'Models',
    privacy: 'Privacy',
    download: 'Download',
    themeToLight: 'Light theme',
    themeToDark: 'Dark theme',
    switchLangLabel: 'RU',
    switchLangHref: '/',
    downloadCta: 'Download',
  },
  hero: {
    headline: 'Offline dictation that works in any window.',
    subheadline:
      'Press Ctrl+Space, speak naturally — local speech recognition transcribes your voice without the cloud and pastes text right at your cursor.',
    primaryCtaByOs: {
      windows: 'Download for Windows',
      'ubuntu-debian': 'Download .deb for Linux',
      fedora: 'Download .rpm for Fedora',
      macos: 'View builds (Win / Linux)',
      unknown: 'Download Vispeak',
    },
    secondaryCta: 'GitHub Releases',
    macosNotice: 'Supports Windows 10/11 and Linux (x86_64) only. No macOS build.',
    metaBadges: ['Windows 10/11 & Linux x86_64', '16 local models', 'Free · zero telemetry'],
    workbench: {
      hotkeyHint: 'Press Ctrl+Space or click below',
      hotkeyPressed: 'Ctrl + Space',
      clipboardRestored: 'Pasted · clipboard restored',
      pauseLoop: 'Pause animation',
      resumeLoop: 'Resume animation',
      triggerIdle: 'Start dictation',
      triggerRecording: 'Stop recording',
      triggerProcessing: 'Transcribing…',
      cancelLabel: 'Esc — cancel',
      statusReady: 'Ready',
      statusRecording: 'Listening…',
      statusProcessing: 'GigaAM v4 processing…',
      statusPasted: 'Pasted into active window',
      skinLabel: 'Indicator',
      equalizerLabel: 'Equalizer',
      accentLabel: 'Accent',
      skins: {
        full: 'Full',
        compact: 'Compact',
        mini: 'At Caret',
      },
      equalizers: {
        spectrum: 'Spectrum',
        spectrum_wave: 'Spectrum Wave',
        neon_threads: 'Neon Threads',
        particles: 'Particles',
      },
      accents: {
        orange: 'Orange',
        white: 'White',
        black: 'Black',
      },
      apps: {
        vscode: {
          name: 'VS Code',
          windowTitle: 'release_notes.md — Visual Studio Code',
          existingText: '## What’s changed\n\n',
          dictatedText:
            'Added GigaAM v4 E2E RNN-T with punctuation, capitalization, and Russian/English support.',
          placeholder: 'Press Ctrl+Space to paste into the editor…',
        },
        telegram: {
          name: 'Telegram',
          windowTitle: 'Team Chat — Telegram',
          existingText: '',
          dictatedText:
            'Standup moved to 3:30 PM — Windows and Fedora installers are already published in the latest release.',
          placeholder: 'Press Ctrl+Space to dictate a message…',
        },
        notes: {
          name: 'Notes',
          windowTitle: 'release-checklist.txt — Notes',
          existingText: 'Today:\n1. Verify signed auto-update.\n2. ',
          dictatedText: 'Unload model from RAM after 5 minutes idle to keep memory footprint low.',
          placeholder: 'Place cursor and start dictation…',
        },
      },
    },
  },
  howItWorks: {
    heading: 'Three steps, zero context switching',
    subtitle: 'The recording overlay never steals input focus — your cursor stays where you left it.',
    steps: [
      {
        number: '01',
        title: 'Global shortcut',
        description:
          'Trigger from any application with Ctrl+Space in toggle or push-to-talk mode. Optionally ducks music and video playback while you speak.',
        detail: 'Windows · X11 · Wayland Portal',
      },
      {
        number: '02',
        title: 'Local recognition',
        description:
          'Captures strict 16 kHz mono audio, filters silence via Silero VAD, and transcribes on a dedicated background thread.',
        detail: '16 kHz · Silero VAD · Offline',
      },
      {
        number: '03',
        title: 'Clean paste into focus',
        description:
          'Text lands in your active field immediately, and your previous clipboard contents are restored after ~300 ms.',
        detail: '5 paste methods + history',
      },
    ],
  },
  craft: {
    heading: 'Built for daily typing',
    subtitle: 'Real customization and memory controls from the Rust + Tauri 2 desktop app.',
    items: [
      {
        title: '3 overlay skins & 4 equalizers',
        description:
          'Full bar with cancel hint, compact pill, or mini caret indicator. Choose Spectrum, Spectrum Wave, Neon Threads, or Particles.',
        meta: 'HiDPI Canvas',
      },
      {
        title: 'Auto-unload from RAM',
        description:
          'Automatically free system memory after 1, 5, or 15 minutes of inactivity and reload on your next hotkey press.',
        meta: '0 / 1 / 5 / 15 min',
      },
      {
        title: 'Local history & re-transcription',
        description:
          'Keep up to 10 recent dictations on disk to play back audio, copy, re-paste, or re-transcribe with a different model.',
        meta: 'User-controlled limit',
      },
      {
        title: 'Context prompt hints',
        description:
          'Supply domain terms, names, or stack keywords (e.g. React, Tauri, Rust) to boost accuracy on technical speech.',
        meta: 'Initial Prompt',
      },
    ],
    insertionMethodsTitle: '5 text insertion methods for any editor or terminal',
    insertionMethods: [
      'Paste (Ctrl+V)',
      'Plain paste (Ctrl+Shift+V)',
      'Shift+Insert',
      'Type characters',
      'Copy only',
    ],
  },
  models: {
    heading: '16 local models for any hardware',
    subtitle:
      'Models are not bundled in the installer — download only what you need directly from Hugging Face.',
    filters: {
      recommended: 'Recommended',
      'ru-en': 'RU + EN',
      multilingual: 'Multilingual',
      'low-end': 'Low-end PCs',
      all: 'All models',
    },
    tags: {
      Recommended: 'Recommended',
      Punctuation: 'Punctuation',
      'RU + EN': 'RU + EN',
      Russian: 'Russian',
      Multilingual: 'Multilingual',
      LowEnd: 'Low-end PCs',
      MaxQuality: 'Max quality',
    },
    speedLabel: 'Speed',
    accuracyLabel: 'Accuracy',
    languagesUnit: 'langs',
    sizeUnit: 'MB',
    streamingBadge: 'Live Text',
    translationEnBadge: 'Translate → EN',
    translationPairsBadge: 'Translate ⇄',
    downloadNote: 'Downloaded inside the app from Hugging Face only when you explicitly click Download.',
  },
  privacy: {
    heading: 'Your voice stays on your desk',
    subtitle: 'Zero telemetry, zero analytics, and no monthly fee per spoken minute.',
    cloudHeader: 'Cloud dictation',
    vispeakHeader: 'Vispeak (local)',
    diagram: {
      cloudFlowTitle: 'Cloud pipeline',
      cloudFlowBadge: 'Audio leaves device',
      localFlowTitle: 'Vispeak boundary',
      localFlowBadge: '0 bytes sent out',
      micLabel: 'Mic',
      serverLabel: 'Remote API',
      localEngineLabel: 'Local CPU',
    },
    rows: [
      {
        label: 'Audio transmission',
        cloud: 'Recordings sent to remote servers',
        vispeak: '0 bytes of audio ever leave your PC',
      },
      {
        label: 'Pricing & quotas',
        cloud: 'Monthly subscription or minute caps',
        vispeak: 'Free forever, unlimited dictation',
      },
      {
        label: 'Account required',
        cloud: 'Sign-up and billing details',
        vispeak: 'No accounts or sign-in',
      },
      {
        label: 'Offline availability',
        cloud: 'Fails without internet',
        vispeak: '100% offline once a model is downloaded',
      },
      {
        label: 'Network requests',
        cloud: 'Continuous traffic on every phrase',
        vispeak: 'Only GitHub update checks and user-triggered model downloads',
      },
    ],
    pathsTitle: 'Where local dictation history lives',
    windowsPathLabel: 'Windows',
    linuxPathLabel: 'Linux',
    networkNote: 'History retention is configurable (0, 5, or 10 entries) and clearable in one click.',
  },
  download: {
    heading: 'Install Vispeak',
    subtitle: 'Signed installers for Windows 10/11 and Linux x86_64 with built-in auto-updates.',
    versionPrefix: 'Latest release:',
    fallbackNotice: 'Showing links to the latest release on GitHub Releases.',
    tabs: {
      windows: 'Windows 10/11',
      'ubuntu-debian': 'Ubuntu / Debian',
      fedora: 'Fedora 44',
    },
    windows: {
      primaryTitle: 'NSIS Installer (.exe)',
      primaryDesc: 'Recommended installer for Windows 10 and 11 (x86_64). Installs to Program Files.',
      primaryBtn: 'Download .exe',
      secondaryTitle: 'MSI Package (.msi)',
      secondaryDesc: 'Alternative installer for managed or silent deployments.',
      secondaryBtn: 'Download .msi',
      uacNote:
        'Since v1.5.0, installing and updating requests administrator elevation (UAC). Settings and models stay in %LOCALAPPDATA%\\app.vispeak.',
    },
    linux: {
      ubuntuLabel: 'Ubuntu 24.04+',
      debianLabel: 'Debian 13+',
      fedoraLabel: 'Fedora 44',
      downloadBtn: 'Download package',
      commandHint: 'Run inside your Downloads folder:',
      copyBtn: 'Copy',
      copiedBtn: 'Copied',
      waylandNote:
        'On Wayland, approve the GlobalShortcuts and RemoteDesktop system portals on first launch. Live Text streaming is unavailable on Wayland.',
    },
    updatesTitle: 'Signed auto-updates',
    updatesDesc:
      'Windows, Ubuntu/Debian DEB, and Fedora RPM builds check for updates in settings and install only cryptographically signed GitHub releases.',
    limitationsTitle: 'Honest limitations',
    limitations: [
      'x86_64 architecture only. No macOS or ARM builds.',
      'Linux build is owner-verified on Fedora 44 KDE (Wayland) and packaged for Ubuntu 24.04+ and Debian 13+.',
      'Speech models are not bundled in the installer and are downloaded separately in-app.',
    ],
    allReleasesLink: 'All releases & signatures on GitHub',
  },
  support: {
    heading: 'Support development',
    description:
      'Vispeak is built by a single author and shipped for free. If it saves you time every day, you can support ongoing releases.',
    boostyLabel: 'Support on Boosty',
    boostyUrl: 'https://boosty.to/v2p/donate',
    dalinkLabel: 'Support via DaLink',
    dalinkUrl: 'https://dalink.to/v2p',
  },
  footer: {
    versionLabel: 'Release',
    releasesLabel: 'GitHub Releases',
    licenseNote: '© 2026 V2P | Vladimir Puchnin. All rights reserved.',
    portfolioLabel: 'Author portfolio (v2p.su)',
    portfolioUrl: 'https://v2p.su/',
    langSwitchLabel: 'Русский',
    langSwitchHref: '/',
  },
}

export function getDictionary(locale: Locale): SiteDictionary {
  return locale === 'en' ? EN_DICTIONARY : RU_DICTIONARY
}
