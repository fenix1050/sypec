import { describe, expect, it, vi } from 'vitest'
import {
  deleteProductImage,
  replaceProductImage,
  uploadProductImage,
  type ProductImagePort,
} from '@/features/admin/product-images'

const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0])

function port(): ProductImagePort & {
  storage: { upload: ReturnType<typeof vi.fn>; remove: ReturnType<typeof vi.fn> }
  images: {
    attach: ReturnType<typeof vi.fn>
    saveCleanup: ReturnType<typeof vi.fn>
    markDeletePending: ReturnType<typeof vi.fn>
    delete: ReturnType<typeof vi.fn>
  }
} {
  return {
    storage: {
      upload: vi.fn(),
      remove: vi.fn(),
      publicUrl: (path) => `https://storage.example/${path}`,
    },
    images: {
      attach: vi.fn(),
      saveCleanup: vi.fn(),
      markDeletePending: vi.fn().mockResolvedValue({ id: 'old-image', path: 'images/old.jpg' }),
      delete: vi.fn(),
    },
  }
}

const image = { productId: 'product-1', contentType: 'image/jpeg', bytes: jpeg }

describe('product image lifecycle', () => {
  it('rejects an unauthorized actor before touching Storage', async () => {
    const media = port()

    await expect(uploadProductImage({ role: 'VIEWER' }, image, media)).rejects.toThrow(
      'Unauthorized'
    )
    expect(media.storage.upload).not.toHaveBeenCalled()
  })

  it('allows EDITOR product media and attaches only after a successful upload', async () => {
    const media = port()

    await uploadProductImage({ role: 'EDITOR' }, image, media)

    expect(media.images.attach).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'product-1',
        contentType: 'image/jpeg',
        url: expect.stringMatching(/^https:\/\/storage\.example\/images\//),
      })
    )
    expect(media.storage.upload.mock.invocationCallOrder[0]).toBeLessThan(
      media.images.attach.mock.invocationCallOrder[0]
    )
  })

  it('compensates an uploaded object when attachment persistence fails', async () => {
    const media = port()
    media.images.attach.mockRejectedValue(new Error('database unavailable'))

    await expect(uploadProductImage({ role: 'ADMIN' }, image, media)).rejects.toThrow(
      'Product image operation failed'
    )
    expect(media.storage.remove).toHaveBeenCalledWith(expect.stringMatching(/^images\//))
  })

  it('retains an unverified cleanup state when attachment and cleanup both fail', async () => {
    const media = port()
    media.images.attach.mockRejectedValue(new Error('database unavailable'))
    media.storage.remove.mockRejectedValue(new Error('storage unavailable'))

    await expect(uploadProductImage({ role: 'ADMIN' }, image, media)).rejects.toThrow(
      'Product image operation failed'
    )
    expect(media.images.saveCleanup).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'product-1',
        verifiedAt: null,
        deletePendingAt: expect.any(Date),
      })
    )
  })

  it('marks the replaced image pending before deleting its object', async () => {
    const media = port()

    await replaceProductImage({ role: 'EDITOR' }, { ...image, imageId: 'old-image' }, media)

    expect(media.images.markDeletePending).toHaveBeenCalledWith('old-image')
    expect(media.storage.remove).toHaveBeenCalledWith('images/old.jpg')
    expect(media.images.delete).toHaveBeenCalledWith('old-image')
    expect(media.images.markDeletePending.mock.invocationCallOrder[0]).toBeLessThan(
      media.storage.remove.mock.invocationCallOrder[0]
    )
  })

  it('keeps a delete-pending record when Storage deletion fails', async () => {
    const media = port()
    media.storage.remove.mockRejectedValue(new Error('storage unavailable'))

    await expect(deleteProductImage({ role: 'EDITOR' }, 'old-image', media)).rejects.toThrow(
      'Product image operation failed'
    )
    expect(media.images.markDeletePending).toHaveBeenCalledWith('old-image')
    expect(media.images.delete).not.toHaveBeenCalled()
  })
})
