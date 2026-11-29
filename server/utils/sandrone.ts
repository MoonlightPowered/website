import { joinURL } from 'ufo'
import type { GqlDocument, GqlVariables } from './graphql'

const TIMEOUT_MS = 5000

/** Thrown for an HTTP failure, a timeout or a GraphQL `errors` array. */
export class SandroneError extends Error {
  override name = 'SandroneError'
}

/** Base URL for server-side calls: `sandroneApiBase`, else the public Sandrone URL. */
export function sandroneApiBase(): string {
  const config = useRuntimeConfig()
  return config.sandroneApiBase || config.public.sandroneUrl
}

/**
 * Anonymous GraphQL request to Sandrone (`POST <apiBase>/graphql`). Throws `SandroneError` on an HTTP error,
 * a timeout (5 s) or a response with an `errors` array.
 */
export async function sandroneGraphql<TData, TVariables extends GqlVariables | undefined>(
  document: GqlDocument<TData, TVariables>,
  variables: TVariables
): Promise<TData> {
  const config = useRuntimeConfig()
  let response: { data?: TData | null, errors?: { message?: string }[] }
  try {
    response = await $fetch<typeof response>(joinURL(sandroneApiBase(), 'graphql'), {
      method: 'POST',
      body: { query: document.query, variables: variables ?? {} },
      headers: {
        'Accept': 'application/json',
        'User-Agent': `MoonlightWebsite (+${config.public.siteUrl})`
      },
      timeout: TIMEOUT_MS,
      retry: 0
    })
  } catch (error) {
    throw new SandroneError(`Sandrone request failed: ${error instanceof Error ? error.message : String(error)}`, { cause: error })
  }
  if (response?.errors?.length) {
    throw new SandroneError(`Sandrone GraphQL error: ${response.errors.map(e => e.message ?? 'unknown').join('; ')}`)
  }
  if (!response?.data) {
    throw new SandroneError('Sandrone GraphQL response without data')
  }
  return response.data
}
