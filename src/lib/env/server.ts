import { z } from 'zod'

const nodeEnvSchema = z.enum(['development', 'test', 'production']).default('development')

const runtimeEnvSchema = z.object({
  NODE_ENV: nodeEnvSchema,
  DATABASE_URL: z.string().url('DATABASE_URL must be a valid URL'),
})

const testEnvSchema = z.object({
  NODE_ENV: z.literal('test'),
})

const productionEnvSchema = runtimeEnvSchema.extend({
  NODE_ENV: z.literal('production'),
  ADMIN_USERNAME: z.string().min(1, 'ADMIN_USERNAME is required'),
  ADMIN_PASSWORD: z.string().min(1, 'ADMIN_PASSWORD is required'),
  ADMIN_SESSION_SECRET: z
    .string()
    .min(32, 'ADMIN_SESSION_SECRET must be at least 32 characters long'),
  NEXT_PUBLIC_WHATSAPP_PHONE: z
    .string()
    .regex(/^\d{8,15}$/, 'NEXT_PUBLIC_WHATSAPP_PHONE must contain 8 to 15 digits'),
  SUPABASE_URL: z.string().url('SUPABASE_URL must be a valid URL'),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1, 'SUPABASE_SERVICE_ROLE_KEY is required'),
})

export type ServerEnv = z.infer<typeof runtimeEnvSchema> | z.infer<typeof testEnvSchema>
export type ProductionServerEnv = z.infer<typeof productionEnvSchema>

export function validateServerEnv(
  env: NodeJS.ProcessEnv = process.env
): ServerEnv | ProductionServerEnv {
  const nodeEnv = nodeEnvSchema.parse(env.NODE_ENV)
  const schema =
    nodeEnv === 'test'
      ? testEnvSchema
      : nodeEnv === 'production'
        ? productionEnvSchema
        : runtimeEnvSchema
  const result = schema.safeParse({ ...env, NODE_ENV: nodeEnv })

  if (!result.success) {
    const details = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ')

    throw new Error(`Invalid server environment configuration. ${details}`)
  }

  return result.data
}
