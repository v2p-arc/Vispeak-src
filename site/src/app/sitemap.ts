import type { MetadataRoute } from 'next'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://vispeak.v2p.su/',
      changeFrequency: 'weekly',
      priority: 1,
      alternates: {
        languages: {
          ru: 'https://vispeak.v2p.su/',
          en: 'https://vispeak.v2p.su/en',
        },
      },
    },
    {
      url: 'https://vispeak.v2p.su/en',
      changeFrequency: 'weekly',
      priority: 0.9,
      alternates: {
        languages: {
          ru: 'https://vispeak.v2p.su/',
          en: 'https://vispeak.v2p.su/en',
        },
      },
    },
  ]
}
