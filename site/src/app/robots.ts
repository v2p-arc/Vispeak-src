import type { MetadataRoute } from 'next'

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
    },
    sitemap: 'https://vispeak.v2p.su/sitemap.xml',
    host: 'https://vispeak.v2p.su',
  }
}
