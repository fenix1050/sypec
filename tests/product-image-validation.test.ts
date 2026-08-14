import { describe, expect, it } from 'vitest'
import {
  MAX_PRODUCT_IMAGE_BYTES,
  createProductImagePath,
  isProductImagePath,
  validateProductImage,
} from '@/features/admin/product-image-validation'

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])
const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
const webp = new Uint8Array([
  0x52, 0x49, 0x46, 0x46, 0x04, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
])

describe('product image validation', () => {
  it.each([
    ['image/jpeg', jpeg, 'jpg'],
    ['image/png', png, 'png'],
    ['image/webp', webp, 'webp'],
  ])('accepts matching %s magic bytes', (contentType, bytes, extension) => {
    expect(validateProductImage({ contentType, bytes })).toEqual({ contentType, extension })
  })

  it('rejects content whose declared type does not match its magic bytes', () => {
    expect(() => validateProductImage({ contentType: 'image/png', bytes: jpeg })).toThrow(
      'Invalid product image'
    )
  })

  it('accepts an image at the 5 MiB boundary and rejects one byte more', () => {
    expect(
      validateProductImage({
        contentType: 'image/jpeg',
        bytes: new Uint8Array(MAX_PRODUCT_IMAGE_BYTES).map((_, index) => jpeg[index] ?? 0),
      })
    ).toEqual({ contentType: 'image/jpeg', extension: 'jpg' })

    expect(() =>
      validateProductImage({
        contentType: 'image/jpeg',
        bytes: new Uint8Array(MAX_PRODUCT_IMAGE_BYTES + 1).map((_, index) => jpeg[index] ?? 0),
      })
    ).toThrow('Invalid product image')
  })

  it('creates non-guessable paths without product or client-provided names', () => {
    const first = createProductImagePath('jpg')
    const second = createProductImagePath('jpg')

    expect(first).toMatch(/^images\/[0-9a-f-]{36}\.jpg$/)
    expect(second).toMatch(/^images\/[0-9a-f-]{36}\.jpg$/)
    expect(first).not.toBe(second)
  })

  it('accepts only generated opaque paths for privileged Storage operations', () => {
    expect(isProductImagePath(createProductImagePath('webp'))).toBe(true)
    expect(isProductImagePath('../../other-bucket/object.png')).toBe(false)
    expect(isProductImagePath('images/client-name.png')).toBe(false)
  })

  it('rejects unsupported or malformed input with the same safe error', () => {
    expect(() => validateProductImage({ contentType: 'image/gif', bytes: png })).toThrow(
      'Invalid product image'
    )
    expect(() =>
      validateProductImage({ contentType: 'image/jpeg', bytes: new Uint8Array() })
    ).toThrow('Invalid product image')
  })
})
