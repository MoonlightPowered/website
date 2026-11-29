import { queryCollection } from '@nuxt/content/server'
import { escapeXml, javadocsEnabledFor, siteBaseUrl } from '../utils/site'

const MARKETING_ROUTES = ['/', '/downloads', '/docs', '/contribute']

/** Built per request from the registry and the docs collection, on the runtime site URL. */
export default defineEventHandler(async (event) => {
  const base = siteBaseUrl(event)
  const projects = await registryProjects(event)
  const docs = await queryCollection(event, 'docs').select('path').all()

  const paths = new Set<string>(MARKETING_ROUTES)
  if (javadocsEnabledFor(event)) paths.add('/javadocs')
  for (const project of projects) {
    paths.add(`/software/${project.key}`)
    paths.add(`/downloads/${project.key}`)
  }
  for (const doc of docs) {
    // `.navigation` files are navigation metadata, not pages.
    if (doc.path.split('/').some(segment => segment.startsWith('.'))) continue
    paths.add(doc.path.length > 1 ? doc.path.replace(/\/+$/, '') : doc.path)
  }

  const urls = [...paths].map(path => `  <url><loc>${escapeXml(base + path)}</loc></url>`)

  setHeader(event, 'content-type', 'application/xml; charset=utf-8')
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
})
