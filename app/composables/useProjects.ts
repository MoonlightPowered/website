/** All registry entries (`content/projects/*.yml`). */
export function useProjects() {
  return useAsyncData('projects', async () => (await queryCollection('projects').all()) as unknown as Project[])
}

/** A single registry entry by key; throws a 404 when it does not exist. */
export async function useProject(key: MaybeRefOrGetter<string>) {
  const result = await useAsyncData(
    `project:${toValue(key)}`,
    async () => (await queryCollection('projects').where('key', '=', toValue(key)).first()) as unknown as Project | null,
    { watch: [() => toValue(key)] }
  )
  if (!result.data.value) {
    throw createError({ statusCode: 404, statusMessage: 'Project not found', fatal: true })
  }
  return result as typeof result & { data: Ref<Project> }
}
