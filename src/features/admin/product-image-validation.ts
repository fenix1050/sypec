import { randomUUID } from 'node:crypto'

export const MAX_PRODUCT_IMAGE_BYTES = 5 * 1024 * 1024

type ProductImageType = 'image/jpeg' | 'image/png' | 'image/webp'

const imageTypes: Record<
  ProductImageType,
  { extension: 'jpg' | 'png' | 'webp'; matches: (bytes: Uint8Array) => boolean }
> = {
  'image/jpeg': {
    extension: 'jpg',
    matches: (bytes) => bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff,
  },
  'image/png': {
    extension: 'png',
    matches: (bytes) =>
      bytes[0] === 0x89 &&
      bytes[1] === 0x50 &&
      bytes[2] === 0x4e &&
      bytes[3] === 0x47 &&
      bytes[4] === 0x0d &&
      bytes[5] === 0x0a &&
      bytes[6] === 0x1a &&
      bytes[7] === 0x0a,
  },
  'image/webp': {
    extension: 'webp',
    matches: (bytes) =>
      bytes[0] === 0x52 &&
      bytes[1] === 0x49 &&
      bytes[2] === 0x46 &&
      bytes[3] === 0x46 &&
      bytes[8] === 0x57 &&
      bytes[9] === 0x45 &&
      bytes[10] === 0x42 &&
      bytes[11] === 0x50,
  },
}

export type ValidProductImage = {
  contentType: ProductImageType
  extension: 'jpg' | 'png' | 'webp'
}

export function validateProductImage(input: {
  contentType: string
  bytes: Uint8Array
}): ValidProductImage {
  const imageType = imageTypes[input.contentType as ProductImageType]

  if (
    !imageType ||
    input.bytes.length === 0 ||
    input.bytes.length > MAX_PRODUCT_IMAGE_BYTES ||
    !imageType.matches(input.bytes)
  ) {
    throw new Error('Invalid product image')
  }

  return { contentType: input.contentType as ProductImageType, extension: imageType.extension }
}

export function createProductImagePath(extension: ValidProductImage['extension']): string {
  return `images/${randomUUID()}.${extension}`
}

export function isProductImagePath(path: string): boolean {
  return /^images\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\.(jpg|png|webp)$/.test(path)
}
