import { createHmac, randomBytes } from 'node:crypto'
import { describe, expect, it } from 'vitest'
import { createWebhookSignature, InvalidWebhookSecretError, verifyWebhookSignature } from '../../server/utils/webhook-signature'

const key = randomBytes(32)
const secret = `whsec_${key.toString('base64')}`
const id = 'sandrone_5f0e8c1c-7c64-4f6e-9d0b-2b0f3f6c9a11'
const timestamp = '1795000000'
const body = '{"type":"build.published","timestamp":"2026-11-29T10:00:00Z","data":{"project":{"id":"1","key":"selenium","type":"SERVER"}}}'

/** Independent re-implementation of Sandrone's WebhookService#createSignature. */
function sandroneSignature(withSecret: string, content: string) {
  const decoded = Buffer.from(withSecret.slice('whsec_'.length), 'base64')
  return `v1,${createHmac('sha256', decoded).update(`${id}.${timestamp}.${content}`).digest('base64')}`
}

describe('verifyWebhookSignature', () => {
  it('accepts a valid signature', () => {
    const signatureHeader = sandroneSignature(secret, body)
    expect(createWebhookSignature({ secret, id, timestamp, body })).toBe(signatureHeader)
    expect(verifyWebhookSignature({ secret, id, timestamp, body, signatureHeader })).toBe(true)
    expect(verifyWebhookSignature({ secret, id, timestamp, body: Buffer.from(body), signatureHeader })).toBe(true)
  })

  it('rejects a signature made with another secret', () => {
    const other = `whsec_${randomBytes(32).toString('base64')}`
    expect(verifyWebhookSignature({ secret, id, timestamp, body, signatureHeader: sandroneSignature(other, body) })).toBe(false)
  })

  it('rejects a tampered body, id or timestamp', () => {
    const signatureHeader = sandroneSignature(secret, body)
    expect(verifyWebhookSignature({ secret, id, timestamp, body: body.replace('selenium', 'selenivm'), signatureHeader })).toBe(false)
    expect(verifyWebhookSignature({ secret, id: `${id}x`, timestamp, body, signatureHeader })).toBe(false)
    expect(verifyWebhookSignature({ secret, id, timestamp: '1795000001', body, signatureHeader })).toBe(false)
  })

  it('accepts a match among several candidates and skips malformed ones without throwing', () => {
    const valid = sandroneSignature(secret, body)
    const header = ['v1,AAAA', 'v2,' + valid.slice(3), 'garbage', 'v1,', 'v1,!!!not-base64!!!', sandroneSignature(secret, 'other'), valid].join(' ')
    expect(verifyWebhookSignature({ secret, id, timestamp, body, signatureHeader: header })).toBe(true)
    expect(verifyWebhookSignature({ secret, id, timestamp, body, signatureHeader: 'v1,AAAA v1,' + 'A'.repeat(100) })).toBe(false)
  })

  it('throws for a secret without the whsec_ prefix', () => {
    const signatureHeader = sandroneSignature(secret, body)
    expect(() => verifyWebhookSignature({ secret: key.toString('base64'), id, timestamp, body, signatureHeader })).toThrow(InvalidWebhookSecretError)
    expect(() => verifyWebhookSignature({ secret: 'whsec_', id, timestamp, body, signatureHeader })).toThrow(InvalidWebhookSecretError)
  })
})
