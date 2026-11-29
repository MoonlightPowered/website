import { Buffer } from 'node:buffer'
import { createHmac, timingSafeEqual } from 'node:crypto'

/*
 * Standard Webhooks verification, matching Sandrone's `WebhookService#createSignature`:
 * HMAC-SHA256 over `<webhook-id>.<webhook-timestamp>.<raw body>` with the base64-decoded part of the `whsec_`
 * secret; the header carries one or more space-separated `v1,<base64>` candidates.
 */

const SECRET_PREFIX = 'whsec_'
const SIGNATURE_BYTES = 32

/** The configured secret does not have the `whsec_` form; a configuration error, not a bad request. */
export class InvalidWebhookSecretError extends Error {
  override name = 'InvalidWebhookSecretError'
}

export interface WebhookSignatureInput {
  secret: string
  id: string
  timestamp: string
  /** The raw request body, byte for byte as received. */
  body: string | Uint8Array
  /** Value of the `webhook-signature` header. */
  signatureHeader: string
}

function decodeSecret(secret: string): Buffer {
  if (!secret.startsWith(SECRET_PREFIX)) throw new InvalidWebhookSecretError('Webhook secret must start with whsec_')
  const key = Buffer.from(secret.slice(SECRET_PREFIX.length), 'base64')
  if (!key.length) throw new InvalidWebhookSecretError('Webhook secret is empty')
  return key
}

/** The `v1,<base64>` signature Sandrone sends for these inputs (also used by tests and local scripts). */
export function createWebhookSignature({ secret, id, timestamp, body }: Omit<WebhookSignatureInput, 'signatureHeader'>): string {
  const mac = createHmac('sha256', decodeSecret(secret))
  mac.update(`${id}.${timestamp}.`, 'utf8')
  mac.update(typeof body === 'string' ? Buffer.from(body, 'utf8') : body)
  return `v1,${mac.digest('base64')}`
}

/**
 * Whether any `v1` candidate in the header matches. Candidates are compared in constant time; malformed candidates
 * or ones of the wrong length are skipped. Throws `InvalidWebhookSecretError` for a malformed secret.
 */
export function verifyWebhookSignature(input: WebhookSignatureInput): boolean {
  const expected = Buffer.from(createWebhookSignature(input).slice(3), 'base64')
  let matched = false
  for (const candidate of input.signatureHeader.trim().split(/\s+/)) {
    const comma = candidate.indexOf(',')
    if (comma < 0 || candidate.slice(0, comma) !== 'v1') continue
    const actual = Buffer.from(candidate.slice(comma + 1), 'base64')
    if (actual.length !== SIGNATURE_BYTES) continue
    // no early exit: every candidate costs the same
    if (timingSafeEqual(actual, expected)) matched = true
  }
  return matched
}
