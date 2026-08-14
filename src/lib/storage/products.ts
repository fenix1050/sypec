import 'server-only'

import { z } from 'zod'
import { isProductImagePath } from '@/features/admin/product-image-validation'

const productStorageEnvSchema = z.object({
  SUPABASE_URL: z.string().url(),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(1),
})

type ProductsStorageConfig = z.infer<typeof productStorageEnvSchema>

export function readProductsStorageConfig(
  env: NodeJS.ProcessEnv = process.env
): ProductsStorageConfig {
  const parsed = productStorageEnvSchema.safeParse(env)

  if (!parsed.success) {
    throw new Error('Invalid product storage configuration')
  }

  return parsed.data
}

function objectUrl(baseUrl: string, path: string) {
  return new URL(`/storage/v1/object/products/${path}`, baseUrl).toString()
}

export function createProductsStorage(
  config = readProductsStorageConfig(),
  request: typeof fetch = fetch
) {
  const headers = {
    apikey: config.SUPABASE_SERVICE_ROLE_KEY,
    Authorization: `Bearer ${config.SUPABASE_SERVICE_ROLE_KEY}`,
  }

  return {
    publicUrl(path: string) {
      assertProductImagePath(path)
      return new URL(`/storage/v1/object/public/products/${path}`, config.SUPABASE_URL).toString()
    },

    async upload(path: string, bytes: Uint8Array<ArrayBuffer>, contentType: string) {
      assertProductImagePath(path)
      const response = await request(objectUrl(config.SUPABASE_URL, path), {
        method: 'POST',
        headers: { ...headers, 'Content-Type': contentType, 'x-upsert': 'false' },
        body: bytes,
      })

      if (!response.ok) throw new Error('Product image storage operation failed')
    },

    async remove(path: string) {
      assertProductImagePath(path)
      const response = await request(objectUrl(config.SUPABASE_URL, path), {
        method: 'DELETE',
        headers,
      })

      if (!response.ok) throw new Error('Product image storage operation failed')
    },
  }
}

function assertProductImagePath(path: string) {
  if (!isProductImagePath(path)) throw new Error('Invalid product image path')
}
