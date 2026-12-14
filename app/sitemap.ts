import type { MetadataRoute } from 'next'
import { SITE_URL } from '@/lib/site'
import { tools } from '@/tools/registry'

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    { url: `${SITE_URL}/` },
    { url: `${SITE_URL}/lab` },
    { url: `${SITE_URL}/projects` },
    { url: `${SITE_URL}/about` },
    ...tools.map((t) => ({ url: `${SITE_URL}/lab/${t.slug}`, lastModified: t.date })),
  ]
}
