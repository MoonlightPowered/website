import type { ContentSearchFile } from '@nuxt/ui'

/**
 * Search sections of the docs collection, fetched when the search dialog is first opened.
 * Querying them in the browser loads the SQLite WASM database (about 3.5 MB), which no page should pay for until search is used.
 */
export function useDocsSearchFiles() {
  const { open } = useContentSearch()
  const files = shallowRef<ContentSearchFile[]>([])

  const stop = watch(open, async (isOpen) => {
    if (!isOpen) return
    stop()
    files.value = (await queryCollectionSearchSections('docs')) as ContentSearchFile[]
  }, { immediate: true })

  return files
}
