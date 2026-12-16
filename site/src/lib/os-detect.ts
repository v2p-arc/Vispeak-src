export type DetectedOs = 'windows' | 'ubuntu-debian' | 'fedora' | 'macos' | 'unknown'
export type DownloadTabId = 'windows' | 'ubuntu-debian' | 'fedora'

interface NavigatorUAData {
  platform?: string
}

export function detectClientOs(): DetectedOs {
  if (typeof navigator === 'undefined') {
    return 'unknown'
  }

  const nav = navigator as Navigator & { userAgentData?: NavigatorUAData }
  const ua = (nav.userAgent || '').toLowerCase()
  const platform = (nav.userAgentData?.platform || nav.platform || '').toLowerCase()

  if (platform.includes('win') || ua.includes('windows')) {
    return 'windows'
  }

  if (platform.includes('mac') || ua.includes('mac os') || ua.includes('macintosh')) {
    return 'macos'
  }

  if (ua.includes('fedora')) {
    return 'fedora'
  }

  if (ua.includes('ubuntu') || ua.includes('debian') || platform.includes('linux') || ua.includes('linux')) {
    return 'ubuntu-debian'
  }

  return 'unknown'
}

export function getDefaultDownloadTab(os: DetectedOs): DownloadTabId {
  if (os === 'fedora') return 'fedora'
  if (os === 'ubuntu-debian') return 'ubuntu-debian'
  return 'windows'
}
