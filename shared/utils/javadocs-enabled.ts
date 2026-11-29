/**
 * The one definition of "javadocs are enabled": the runtime setting `javadocsUrl`
 * (`NUXT_PUBLIC_JAVADOCS_URL`) is non-empty. Everything javadoc-related on the site (links, buttons, the
 * /javadocs page, the sitemap entry, `jd:` references in the docs) switches on this. Auto-imported in the app
 * and in the server; `useJavadocUrl().enabled` and `javadocsEnabledFor(event)` wrap it with the runtime config.
 */
export function javadocsEnabled(baseUrl: string | null | undefined): boolean {
  return typeof baseUrl === 'string' && baseUrl.trim() !== ''
}
