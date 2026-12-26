/*
 * Tree behind `::config`: a config reference file (`content/configs/**.yml`) turned into nodes to render.
 *
 * The file mirrors the real config, as PaperMC/docs does. A map with a `default` key is a setting
 * (`{ default, description? }`); any other map is a section. A list keeps a single item as an example: either
 * directly (`key: [item]`) or, to give the list a description, as the default (`key: { default: [item], description }`).
 */

export interface ConfigSetting {
  kind: 'setting'
  key: string
  id: string
  value: string
  description?: string
}

export interface ConfigSection {
  kind: 'section'
  key: string
  id: string
  children: ConfigNode[]
}

export interface ConfigList {
  kind: 'list'
  key: string
  id: string
  description?: string
  /** Settings of the example item when the list holds maps. */
  item: ConfigNode[] | null
  /** The values when the list holds plain values. */
  values: string[]
}

export type ConfigNode = ConfigSetting | ConfigSection | ConfigList

type Raw = Record<string, unknown>

function isMap(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function description(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

function list(key: string, id: string, entries: unknown[], text: string | undefined, path: string[]): ConfigList {
  const first = entries[0]
  return {
    kind: 'list',
    key,
    id,
    description: text,
    item: isMap(first) ? configTree(first, path) : null,
    values: isMap(first) ? [] : entries.map(String)
  }
}

/** Nodes of a raw config map, in file order. `path` prefixes the ids (`legacy.knockback.horizontal`). */
export function configTree(raw: Raw, path: string[] = []): ConfigNode[] {
  return Object.entries(raw).map(([key, value]): ConfigNode => {
    const childPath = [...path, key]
    const id = childPath.join('.')
    if (Array.isArray(value)) return list(key, id, value, undefined, childPath)
    if (!isMap(value)) return { kind: 'setting', key, id, value: String(value ?? '') }
    if (!('default' in value)) return { kind: 'section', key, id, children: configTree(value, childPath) }
    if (Array.isArray(value.default)) return list(key, id, value.default, description(value.description), childPath)
    return { kind: 'setting', key, id, value: String(value.default ?? ''), description: description(value.description) }
  })
}

/** Every node id of a tree, to find the file a URL hash points into. */
export function configNodeIds(nodes: readonly ConfigNode[]): string[] {
  return nodes.flatMap((node) => {
    if (node.kind === 'section') return [node.id, ...configNodeIds(node.children)]
    if (node.kind === 'list') return [node.id, ...configNodeIds(node.item ?? [])]
    return [node.id]
  })
}

/** `selenium/combat/legacy` gives `legacy`: the file name without extension, also the prefix of its node ids. */
export function configFileKey(file: string): string {
  return file.split('/').pop()!.replace(/\.ya?ml$/, '')
}

/** `"a, b"` gives `['a', 'b']`. */
export function configFileList(files: string | undefined): string[] {
  return (files ?? '').split(',').map(file => file.trim()).filter(Boolean)
}
