import type { H3Event } from 'h3'

/** The configured public site URL without a trailing slash (runtime config, so env overrides apply). */
export function siteBaseUrl(event: H3Event): string {
  return useRuntimeConfig(event).public.siteUrl.replace(/\/+$/, '')
}

/** Whether javadocs are enabled on this deployment (runtime `javadocsUrl` is non-empty). */
export function javadocsEnabledFor(event: H3Event): boolean {
  return javadocsEnabled(useRuntimeConfig(event).public.javadocsUrl)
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
