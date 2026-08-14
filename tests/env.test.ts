import { describe, expect, it } from 'vitest'
import { validateServerEnv } from '@/lib/env/server'

describe('validateServerEnv', () => {
  it('allows tests without runtime secrets', () => {
    expect(validateServerEnv({ NODE_ENV: 'test' })).toEqual({ NODE_ENV: 'test' })
  })

  it('requires a valid database URL outside tests', () => {
    expect(() => validateServerEnv({ NODE_ENV: 'development' })).toThrow(/DATABASE_URL: Required/)

    expect(() => validateServerEnv({ NODE_ENV: 'development', DATABASE_URL: 'not-a-url' })).toThrow(
      /DATABASE_URL: DATABASE_URL must be a valid URL/
    )
  })

  it('requires production-only admin and WhatsApp configuration in production', () => {
    expect(() =>
      validateServerEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@host:5432/db',
      })
    ).toThrow(/ADMIN_USERNAME: Required/)

    expect(
      validateServerEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@host:5432/db',
        ADMIN_USERNAME: 'admin',
        ADMIN_PASSWORD: 'strong-password',
        ADMIN_SESSION_SECRET: 'a'.repeat(32),
        NEXT_PUBLIC_WHATSAPP_PHONE: '595981123456',
        SUPABASE_URL: 'https://project.supabase.co',
        SUPABASE_SERVICE_ROLE_KEY: 'server-only-test-key',
      })
    ).toEqual({
      NODE_ENV: 'production',
      DATABASE_URL: 'postgresql://user:pass@host:5432/db',
      ADMIN_USERNAME: 'admin',
      ADMIN_PASSWORD: 'strong-password',
      ADMIN_SESSION_SECRET: 'a'.repeat(32),
      NEXT_PUBLIC_WHATSAPP_PHONE: '595981123456',
      SUPABASE_URL: 'https://project.supabase.co',
      SUPABASE_SERVICE_ROLE_KEY: 'server-only-test-key',
    })
  })
  it('requires the server-only Supabase Storage configuration in production', () => {
    expect(() =>
      validateServerEnv({
        NODE_ENV: 'production',
        DATABASE_URL: 'postgresql://user:pass@host:5432/db',
        ADMIN_USERNAME: 'admin',
        ADMIN_PASSWORD: 'strong-password',
        ADMIN_SESSION_SECRET: 'a'.repeat(32),
        NEXT_PUBLIC_WHATSAPP_PHONE: '595981123456',
      })
    ).toThrow(/SUPABASE_URL: Required/)
  })
})
