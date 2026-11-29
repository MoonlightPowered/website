/** Javadoc helpers bound to the runtime `javadocsUrl` setting. */
export function useJavadocUrl() {
  const { public: { javadocsUrl } } = useRuntimeConfig()

  return {
    baseUrl: javadocsUrl,
    root: (project: Pick<Project, 'javadocs'>, entry?: ProjectJavadoc) => javadocRoot(project, javadocsUrl, entry),
    resolve: (href: string, projects: readonly Pick<Project, 'key' | 'javadocs'>[] | null | undefined) =>
      resolveJavadocLink(href, projects, javadocsUrl)
  }
}
