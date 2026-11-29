import type { H3Event } from 'h3'
import { queryCollection } from '@nuxt/content/server'
import type { Project } from '#shared/types/project'

/** Every registry project (`content/projects/*.yml`). */
export async function registryProjects(event: H3Event): Promise<Project[]> {
  return (await queryCollection(event, 'projects').all()) as unknown as Project[]
}

/** One registry project by its website key, or `null`. */
export async function registryProject(event: H3Event, key: string): Promise<Project | null> {
  return (await queryCollection(event, 'projects').where('key', '=', key).first()) as unknown as Project | null
}
