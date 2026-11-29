import type { ContentNavigationItem } from '@nuxt/content'

/** The docs navigation provided by `app.vue` / `error.vue` (full tree, root `/docs`). */
export function useDocsNavigationTree() {
  return inject<Ref<ContentNavigationItem[] | null | undefined>>('docs-navigation', ref([]))
}

/** Sidebar navigation of one project: the children of the `/docs/<projectKey>` node. */
export function useDocsNavigation(projectKey: MaybeRefOrGetter<string | null | undefined>) {
  const navigation = useDocsNavigationTree()
  return computed(() => {
    const key = toValue(projectKey)
    return key ? withExactLinks(labelSectionIndexes(projectNavigation(navigation.value, key))) : []
  })
}
