import { ImageResponse } from 'next/og'
import { palette } from '@/lib/design/tokens'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

/** The app icon: app/icon.svg drawn at 180 px (iOS needs a PNG). */
export default function AppleIcon() {
  const bar = (left: number, top: number, width: number, h: number, color: string) => (
    <div style={{ position: 'absolute', left, top: top - h / 2, width, height: h, background: color }} />
  )
  return new ImageResponse(
    (
      <div style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', background: palette.paper }}>
        <div style={{ position: 'absolute', left: 83, top: 22, width: 11, height: 136, background: palette.ink }} />
        {bar(34, 51, 101, 14, palette.captured)}
        {bar(51, 84, 101, 14, palette.captured)}
        {bar(101, 124, 62, 22, palette.missed)}
      </div>
    ),
    size,
  )
}
