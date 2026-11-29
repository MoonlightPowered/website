import { siteBaseUrl } from '../utils/site'

/** Built per request so the sitemap URL follows the runtime `NUXT_PUBLIC_SITE_URL`. */
export default defineEventHandler((event) => {
  setHeader(event, 'content-type', 'text/plain; charset=utf-8')
  return [
    'User-agent: *',
    'Allow: /',
    'Disallow: /api/',
    '',
    `Sitemap: ${siteBaseUrl(event)}/sitemap.xml`,
    ''
  ].join('\n')
})
