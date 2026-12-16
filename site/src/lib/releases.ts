export const REPO_URL = 'https://github.com/v2p-arc/Vispeak'
export const RELEASES_PAGE_URL = 'https://github.com/v2p-arc/Vispeak/releases/latest'
const GITHUB_LATEST_API = 'https://api.github.com/repos/v2p-arc/Vispeak/releases/latest'

export interface ReleaseAsset {
  label: string
  filename: string
  url: string
  sizeMb: number | null
  isDirect: boolean
}

export interface ReleaseData {
  version: string
  tag: string
  publishedAt: string | null
  releaseUrl: string
  source: 'live' | 'fallback'
  assets: {
    windowsExe: ReleaseAsset
    windowsMsi: ReleaseAsset
    ubuntuDeb: ReleaseAsset
    debianDeb: ReleaseAsset
    fedoraRpm: ReleaseAsset
  }
}

export const FALLBACK_RELEASE: ReleaseData = {
  version: '1.6.0',
  tag: 'v1.6.0',
  publishedAt: null,
  releaseUrl: RELEASES_PAGE_URL,
  source: 'fallback',
  assets: {
    windowsExe: {
      label: 'Windows NSIS (.exe)',
      filename: 'Vispeak_1.6.0_x64-setup.exe',
      url: RELEASES_PAGE_URL,
      sizeMb: null,
      isDirect: false,
    },
    windowsMsi: {
      label: 'Windows MSI (.msi)',
      filename: 'Vispeak_1.6.0_x64_en-US.msi',
      url: RELEASES_PAGE_URL,
      sizeMb: null,
      isDirect: false,
    },
    ubuntuDeb: {
      label: 'Ubuntu 24.04+ (.deb)',
      filename: 'v1.6.0-ubuntu-vispeak_1.6.0_amd64.deb',
      url: RELEASES_PAGE_URL,
      sizeMb: null,
      isDirect: false,
    },
    debianDeb: {
      label: 'Debian 13+ (.deb)',
      filename: 'v1.6.0-debian-vispeak_1.6.0_amd64.deb',
      url: RELEASES_PAGE_URL,
      sizeMb: null,
      isDirect: false,
    },
    fedoraRpm: {
      label: 'Fedora 44 (.rpm)',
      filename: 'v1.6.0-fedora-vispeak-1.6.0-1.x86_64.rpm',
      url: RELEASES_PAGE_URL,
      sizeMb: null,
      isDirect: false,
    },
  },
}

interface GithubAssetApi {
  name?: string
  browser_download_url?: string
  size?: number
}

interface GithubReleaseApi {
  tag_name?: string
  html_url?: string
  published_at?: string
  assets?: GithubAssetApi[]
}

function matchAsset(
  assets: GithubAssetApi[],
  pattern: RegExp,
  fallback: ReleaseAsset,
): ReleaseAsset {
  const found = assets.find(
    (item) =>
      typeof item.name === 'string' &&
      !item.name.endsWith('.sig') &&
      pattern.test(item.name) &&
      typeof item.browser_download_url === 'string',
  )

  if (!found || !found.name || !found.browser_download_url) {
    return fallback
  }

  const sizeMb = typeof found.size === 'number' && found.size > 0
    ? Math.max(1, Math.round((found.size / (1024 * 1024)) * 10) / 10)
    : null

  return {
    label: fallback.label,
    filename: found.name,
    url: found.browser_download_url,
    sizeMb,
    isDirect: true,
  }
}

export async function getLatestRelease(): Promise<ReleaseData> {
  try {
    const response = await fetch(GITHUB_LATEST_API, {
      next: { revalidate: 1800 },
      headers: {
        Accept: 'application/vnd.github+json',
        'User-Agent': 'vispeak-site/1.6.0',
      },
      signal: AbortSignal.timeout(4000),
    })

    if (!response.ok) {
      return FALLBACK_RELEASE
    }

    const payload = (await response.json()) as GithubReleaseApi
    const rawTag = typeof payload.tag_name === 'string' && payload.tag_name.trim()
      ? payload.tag_name.trim()
      : FALLBACK_RELEASE.tag
    const version = rawTag.replace(/^v/i, '')
    const releaseUrl = typeof payload.html_url === 'string' && payload.html_url.startsWith('https://')
      ? payload.html_url
      : RELEASES_PAGE_URL
    const publishedAt = typeof payload.published_at === 'string' ? payload.published_at : null
    const assets = Array.isArray(payload.assets) ? payload.assets : []

    return {
      version,
      tag: rawTag,
      publishedAt,
      releaseUrl,
      source: 'live',
      assets: {
        windowsExe: matchAsset(assets, /setup\.exe$/i, FALLBACK_RELEASE.assets.windowsExe),
        windowsMsi: matchAsset(assets, /\.msi$/i, FALLBACK_RELEASE.assets.windowsMsi),
        ubuntuDeb: matchAsset(assets, /ubuntu.*\.deb$/i, FALLBACK_RELEASE.assets.ubuntuDeb),
        debianDeb: matchAsset(assets, /debian.*\.deb$/i, FALLBACK_RELEASE.assets.debianDeb),
        fedoraRpm: matchAsset(assets, /fedora.*\.rpm$/i, FALLBACK_RELEASE.assets.fedoraRpm),
      },
    }
  } catch {
    return FALLBACK_RELEASE
  }
}
