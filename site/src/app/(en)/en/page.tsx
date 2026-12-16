import { AppMarquee } from '@/components/AppMarquee'
import { CraftSection } from '@/components/CraftSection'
import { DownloadSection } from '@/components/DownloadSection'
import { HeroSection } from '@/components/HeroSection'
import { HowItWorksSection } from '@/components/HowItWorksSection'
import { ModelsCatalogSection } from '@/components/ModelsCatalogSection'
import { PrivacySection } from '@/components/PrivacySection'
import { SiteHeader } from '@/components/SiteHeader'
import { SupportFooterSection } from '@/components/SupportFooterSection'
import { getDictionary } from '@/lib/dictionary'
import { getLatestRelease } from '@/lib/releases'

export default async function EnHomePage({
  searchParams,
}: {
  searchParams: Promise<{ embed?: string }>
}) {
  const [{ embed }, release] = await Promise.all([searchParams, getLatestRelease()])
  const isEmbed = embed === '1'
  const dict = getDictionary('en')

  if (isEmbed) {
    return (
      <main id="main-content">
        <HeroSection dict={dict} release={release} isEmbed={true} />
      </main>
    )
  }

  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'Vispeak',
    operatingSystem: 'Windows 10, Windows 11, Linux',
    applicationCategory: 'UtilitiesApplication',
    softwareVersion: release.version,
    offers: {
      '@type': 'Offer',
      price: '0',
      priceCurrency: 'USD',
    },
    downloadUrl: release.releaseUrl,
    url: 'https://vispeak.v2p.su/en',
  }

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <SiteHeader dict={dict} />
      <main id="main-content">
        <div className="flex min-h-[calc(100svh-4rem)] flex-col">
          <HeroSection dict={dict} release={release} />
          <AppMarquee locale="en" />
        </div>
        <HowItWorksSection dict={dict} />
        <CraftSection dict={dict} />
        <ModelsCatalogSection dict={dict} />
        <PrivacySection dict={dict} />
        <DownloadSection dict={dict} release={release} />
      </main>
      <SupportFooterSection
        dict={dict}
        version={release.version}
        releaseUrl={release.releaseUrl}
      />
    </>
  )
}
