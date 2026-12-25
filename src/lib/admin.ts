import "server-only"

import crypto from "node:crypto"

export function validAdminKey(value: string) {
  const expected = process.env.ADMIN_PUBLISH_KEY
  if (!expected) return false

  const actualBuffer = Buffer.from(value)
  const expectedBuffer = Buffer.from(expected)
  return actualBuffer.length === expectedBuffer.length && crypto.timingSafeEqual(actualBuffer, expectedBuffer)
}
