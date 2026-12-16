import path from 'node:path'
import { fileURLToPath } from 'node:url'
import type { NextConfig } from 'next'

const siteDir = path.dirname(fileURLToPath(import.meta.url))
const isProd = process.env.NODE_ENV === 'production'

const EMBED_FRAME_ANCESTORS =
  "'self' https://v2p.su http://localhost:3000 http://localhost:3001 http://127.0.0.1:3000"

function buildCsp(frameAncestors = "'none'") {
  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isProd ? '' : " 'unsafe-eval'"}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "font-src 'self'",
    `connect-src 'self'${isProd ? '' : ' ws: wss:'}`,
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    `frame-ancestors ${frameAncestors}`,
    ...(isProd ? ['upgrade-insecure-requests'] : []),
  ].join('; ')
}

const commonHeaders = [
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=(), payment=()' },
  ...(isProd ? [{ key: 'Strict-Transport-Security', value: 'max-age=31536000; includeSubDomains' }] : []),
]

const nextConfig: NextConfig = {
  poweredByHeader: false,
  output: 'standalone',
  outputFileTracingRoot: siteDir,
  turbopack: {
    root: siteDir,
  },
  images: {
    unoptimized: true,
  },
  async headers() {
    return [
      {
        source: '/',
        headers: [...commonHeaders, { key: 'Content-Security-Policy', value: buildCsp(EMBED_FRAME_ANCESTORS) }],
      },
      {
        source: '/en',
        headers: [...commonHeaders, { key: 'Content-Security-Policy', value: buildCsp(EMBED_FRAME_ANCESTORS) }],
      },
      {
        source: '/((?!$|en$).+)',
        headers: [
          ...commonHeaders,
          { key: 'Content-Security-Policy', value: buildCsp("'none'") },
          { key: 'X-Frame-Options', value: 'DENY' },
        ],
      },
    ]
  },
}

export default nextConfig
