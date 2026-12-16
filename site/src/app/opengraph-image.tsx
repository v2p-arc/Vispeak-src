import { readFile } from 'node:fs/promises'
import { join } from 'node:path'
import { ImageResponse } from 'next/og'

export const runtime = 'nodejs'
export const alt = 'Vispeak — Offline Voice Dictation for Windows & Linux'
export const size = {
  width: 1200,
  height: 630,
}
export const contentType = 'image/png'

const BARS = [
  16, 28, 42, 64, 48, 76, 92, 58, 84, 108, 72, 96, 62, 88, 114, 78, 54, 90, 68, 44, 60, 34, 22,
]

export default async function OpenGraphImage() {
  const iconBuffer = await readFile(join(process.cwd(), 'public', 'vispeak-icon.png'))
  const iconDataUri = `data:image/png;base64,${iconBuffer.toString('base64')}`

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          backgroundColor: '#0d0d0d',
          padding: '48px',
          color: '#f5f5f7',
          fontFamily: 'sans-serif',
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            width: '100%',
            height: '100%',
            border: '1px solid #2a2a2e',
            borderRadius: '24px',
            backgroundColor: '#141414',
            padding: '48px',
          }}
        >
          {/* Top brand row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
            <img
              src={iconDataUri}
              width={48}
              height={48}
              alt="Vispeak"
              style={{ borderRadius: '12px' }}
            />
            <span style={{ fontSize: '28px', fontWeight: 700, letterSpacing: '-0.02em' }}>
              Vispeak
            </span>
          </div>

          {/* Headline + Waveform */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '32px' }}>
            <div
              style={{
                fontSize: '56px',
                fontWeight: 700,
                lineHeight: 1.08,
                letterSpacing: '-0.03em',
                maxWidth: '920px',
              }}
            >
              Offline voice dictation for Windows &amp; Linux
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', height: '118px' }}>
              {BARS.map((height, idx) => (
                <div
                  key={idx}
                  style={{
                    width: '10px',
                    height: `${height}px`,
                    borderRadius: '999px',
                    backgroundColor: '#ff5533',
                  }}
                />
              ))}
            </div>
          </div>

          {/* Bottom strip */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderTop: '1px solid #2a2a2e',
              paddingTop: '24px',
              fontSize: '20px',
              color: '#8e8e93',
            }}
          >
            <span>16 local models · Ctrl+Space · Zero telemetry</span>
            <span style={{ color: '#f5f5f7', fontWeight: 600 }}>vispeak.v2p.su</span>
          </div>
        </div>
      </div>
    ),
    {
      ...size,
    },
  )
}
