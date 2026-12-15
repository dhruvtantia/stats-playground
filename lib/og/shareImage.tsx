import { ImageResponse } from 'next/og'
import { palette } from '@/lib/design/tokens'

export const shareImageSize = { width: 1200, height: 630 }
export const shareImageType = 'image/png'

/** Fixed interval rows for the motif: [left %, right %, captured]. Drawn the same way as the figure (D41): misses thicker with end caps. */
const ROWS: readonly [number, number, boolean][] = [
  [18, 74, true], [30, 82, true], [8, 60, true], [22, 70, true], [52, 96, false], [14, 66, true],
  [26, 78, true], [10, 58, true], [34, 88, true], [20, 72, true], [4, 46, false], [28, 80, true],
]

/** The Open Graph and Twitter image: site name, one line of title, and the interval motif. Uses next/og (bundled with Next), default font. */
export function shareImage(title: string) {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', background: palette.paper, padding: 64, color: palette.ink }}>
        <div style={{ fontSize: 32, color: palette.graphite }}>Stats Playground</div>
        <div style={{ fontSize: 60, lineHeight: 1.1, marginTop: 24, maxWidth: 1000 }}>{title}</div>
        <div style={{ position: 'relative', display: 'flex', marginTop: 'auto', height: 220, background: palette.surface, border: `2px solid ${palette.hairline}` }}>
          {ROWS.map(([lo, hi, captured], i) => {
            const top = 14 + i * 16
            const h = captured ? 3 : 6
            return (
              <div key={i} style={{ position: 'absolute', left: `${lo}%`, width: `${hi - lo}%`, top: top - h / 2, height: h, background: captured ? palette.captured : palette.missed, display: 'flex' }}>
                {captured ? null : <div style={{ position: 'absolute', left: 0, top: -4, width: 3, height: 14, background: palette.missed }} />}
                {captured ? null : <div style={{ position: 'absolute', right: 0, top: -4, width: 3, height: 14, background: palette.missed }} />}
              </div>
            )
          })}
          <div style={{ position: 'absolute', left: '47%', top: 0, bottom: 0, width: 3, background: palette.ink }} />
        </div>
      </div>
    ),
    shareImageSize,
  )
}
