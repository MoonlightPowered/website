/**
 * Sandrone webhooks (Standard Webhooks). Port of `references/website/src/pages/webhooks/fill.ts`:
 * 503 without a configured (valid) secret, 400 on missing headers, 401 on a timestamp outside ±300 s or a bad
 * signature, otherwise 202. Events that change what the downloads pages show purge that project's cached release.
 */

const INVALIDATING_TYPES = new Set(['build.published', 'build.promoted', 'version.created', 'version.updated', 'project.updated'])
const TIMESTAMP_TOLERANCE_SECONDS = 300

export default defineEventHandler(async (event) => {
  const secret = useRuntimeConfig(event).sandroneWebhookSecret
  if (!secret) {
    throw createError({ statusCode: 503, statusMessage: 'Sandrone webhooks are not configured on this deployment' })
  }

  const id = getHeader(event, 'webhook-id')
  const timestamp = getHeader(event, 'webhook-timestamp')
  const signatureHeader = getHeader(event, 'webhook-signature')
  if (!id || !timestamp || !signatureHeader) {
    throw createError({ statusCode: 400, statusMessage: 'Missing Standard Webhooks headers' })
  }

  const seconds = Number(timestamp)
  if (!/^\d+$/.test(timestamp) || Math.abs(Math.floor(Date.now() / 1000) - seconds) > TIMESTAMP_TOLERANCE_SECONDS) {
    throw createError({ statusCode: 401, statusMessage: 'Webhook timestamp outside tolerance' })
  }

  // raw bytes: the signature covers the body exactly as sent
  const body = (await readRawBody(event, false)) ?? new Uint8Array()

  let valid: boolean
  try {
    valid = verifyWebhookSignature({ secret, id, timestamp, body, signatureHeader })
  } catch (error) {
    if (error instanceof InvalidWebhookSecretError) {
      console.error('[webhooks] NUXT_SANDRONE_WEBHOOK_SECRET is not a whsec_ secret')
      throw createError({ statusCode: 503, statusMessage: 'Sandrone webhooks are not configured with a valid secret' })
    }
    throw error
  }
  if (!valid) {
    throw createError({ statusCode: 401, statusMessage: 'Invalid webhook signature' })
  }

  setResponseStatus(event, 202)

  let payload: { type?: unknown, data?: { project?: { key?: unknown } } } | null
  try {
    payload = JSON.parse(new TextDecoder().decode(body))
  } catch {
    // signed but not JSON: acknowledge and ignore
    return null
  }

  const key = payload?.data?.project?.key
  if (typeof payload?.type === 'string' && INVALIDATING_TYPES.has(payload.type) && typeof key === 'string' && key) {
    await invalidateProjectRelease(key)
  }
  return null
})
