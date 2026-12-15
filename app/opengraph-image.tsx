import { shareImage, shareImageSize, shareImageType } from '@/lib/og/shareImage'

export const alt = 'Stats Playground: interactive statistics tools, with rows of confidence intervals around a true mean.'
export const size = shareImageSize
export const contentType = shareImageType

export default function Image() {
  return shareImage('Change a number and watch the picture respond.')
}
