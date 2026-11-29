/**
 * A hand-written GraphQL document that carries its result and variable types (no codegen).
 *
 * ```ts
 * export const PROJECT_QUERY = gql<{ project: Project | null }, { key: string }>`
 *   query Project($key: String!) { project(key: $key) { key name type } }
 * `
 * const { project } = await sandroneGraphql(PROJECT_QUERY, { key: 'sandrone' })
 * ```
 *
 * Interpolations are plain strings, so fragments can be shared: `${BUILD_FIELDS}` with
 * `const BUILD_FIELDS = 'fragment BuildFields on Build { ... }'` (include the fragment text once per document).
 */
export interface GqlDocument<TData, TVariables extends GqlVariables | undefined = undefined> {
  readonly query: string
  /** Phantom fields; never set at runtime. */
  readonly __data?: TData
  readonly __variables?: TVariables
}

export type GqlVariables = object

export function gql<TData, TVariables extends GqlVariables | undefined = undefined>(
  strings: TemplateStringsArray,
  ...values: string[]
): GqlDocument<TData, TVariables> {
  let query = strings[0] ?? ''
  values.forEach((value, index) => {
    query += value + (strings[index + 1] ?? '')
  })
  return { query: query.trim() }
}
