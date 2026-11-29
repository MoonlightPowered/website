import type { H3Event } from 'h3'

/** The configured public site URL without a trailing slash (runtime config, so env overrides apply). */
export function siteBaseUrl(event: H3Event): string {
  return useRuntimeConfig(event).public.siteUrl.replace(/\/+$/, '')
}

/** Escapes text for use inside an XML element. */
export function escapeXml(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;')
}
