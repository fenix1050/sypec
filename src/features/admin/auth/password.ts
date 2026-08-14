import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'

const scryptParameters = { cost: 16384, blockSize: 8, parallelization: 1, maxmem: 32 * 1024 * 1024 }
const keyLength = 64

async function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keyLength, scryptParameters, (error, key) =>
      error ? reject(error) : resolve(key)
    )
  })
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16)
  const key = await deriveKey(password, salt)
  return `scrypt$v1$${salt.toString('base64url')}$${key.toString('base64url')}`
}

export async function verifyPassword(password: string, encoded: string) {
  const [, version, encodedSalt, encodedKey] = encoded.split('$')
  if (version !== 'v1' || !encodedSalt || !encodedKey) {
    await deriveKey(password, Buffer.alloc(16))
    return false
  }

  const salt = Buffer.from(encodedSalt, 'base64url')
  const expected = Buffer.from(encodedKey, 'base64url')
  const actual = await deriveKey(password, salt)
  return actual.length === expected.length && timingSafeEqual(actual, expected)
}

export function hashSessionToken(token: string) {
  return createHash('sha256').update(token).digest('hex')
}

export function createSessionToken() {
  return randomBytes(32).toString('base64url')
}

export function loginDenied() {
  return { code: 'invalid' as const }
}

export function isSessionCurrent(
  session: {
    expiresAt: Date
    revokedAt?: Date | null
    user: { active: boolean; role: string | null }
  },
  now = new Date()
) {
  return (
    !session.revokedAt &&
    session.expiresAt > now &&
    session.user.active &&
    Boolean(session.user.role)
  )
}

export function adminSessionCookie(maxAge: number, nodeEnv = process.env.NODE_ENV) {
  return {
    httpOnly: true,
    sameSite: 'lax' as const,
    secure: nodeEnv === 'production',
    path: '/admin',
    maxAge,
  }
}

export function shouldBootstrapAdmin(existingAdminCount: number) {
  return existingAdminCount === 0
}

export function createAuditEvent(actorId: string, targetId: string, action: string) {
  return { actorId, targetId, action }
}
