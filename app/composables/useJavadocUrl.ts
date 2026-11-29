/**
 * Javadoc helpers bound to the runtime `javadocsUrl` setting. `enabled` is false while the setting is empty;
 * `root` and `resolve` then return `null` for everything.
 */
export function useJavadocUrl() {
  const { public: { javadocsUrl } } = useRuntimeConfig()

  return {
    baseUrl: javadocsUrl,
    enabled: javadocsEnabled(javadocsUrl),
    root: (project: Pick<Project, 'javadocs'>, entry?: ProjectJavadoc) => javadocRoot(project, javadocsUrl, entry),
    resolve: (href: string, projects: readonly Pick<Project, 'key' | 'javadocs'>[] | null | undefined) =>
      resolveJavadocLink(href, projects, javadocsUrl)
  }
}
