import { describe, expect, it } from 'vitest'
import { projectPublicProductImages } from '@/features/catalog/product-images'

describe('public product image projection', () => {
  it('returns verified Storage URLs in display order without exposing attachment state', () => {
    const images = projectPublicProductImages([
      {
        url: 'https://storage.example/products/second.webp',
        altText: 'Vista lateral',
        sortOrder: 2,
        storagePath: 'images/second.webp',
        storageVerifiedAt: new Date('2026-08-14T12:00:00Z'),
        storageDeletePendingAt: null,
      },
      {
        url: 'https://storage.example/products/first.webp',
        altText: null,
        sortOrder: 1,
        storagePath: 'images/first.webp',
        storageVerifiedAt: new Date('2026-08-14T12:00:00Z'),
        storageDeletePendingAt: null,
      },
    ])

    expect(images).toEqual([
      { url: 'https://storage.example/products/first.webp', altText: null },
      { url: 'https://storage.example/products/second.webp', altText: 'Vista lateral' },
    ])
  })

  it('keeps a legacy URL readable without inventing Storage verification', () => {
    const images = projectPublicProductImages([
      {
        url: 'https://legacy.example/catalog/producto.jpg',
        altText: 'Producto anterior',
        sortOrder: 0,
        storagePath: null,
        storageVerifiedAt: null,
        storageDeletePendingAt: null,
      },
    ])

    expect(images).toEqual([
      { url: 'https://legacy.example/catalog/producto.jpg', altText: 'Producto anterior' },
    ])
  })

  it('returns no actionable image for detached, unverified, delete-pending, or missing assets', () => {
    const images = projectPublicProductImages([
      {
        url: 'https://storage.example/products/detached.webp',
        altText: null,
        sortOrder: 0,
        storagePath: null,
        storageVerifiedAt: new Date(),
        storageDeletePendingAt: null,
      },
      {
        url: 'https://storage.example/products/unverified.webp',
        altText: null,
        sortOrder: 1,
        storagePath: 'images/unverified.webp',
        storageVerifiedAt: null,
        storageDeletePendingAt: null,
      },
      {
        url: 'https://storage.example/products/deleting.webp',
        altText: null,
        sortOrder: 2,
        storagePath: 'images/deleting.webp',
        storageVerifiedAt: new Date(),
        storageDeletePendingAt: new Date(),
      },
      {
        url: '',
        altText: null,
        sortOrder: 3,
        storagePath: 'images/missing.webp',
        storageVerifiedAt: new Date(),
        storageDeletePendingAt: null,
      },
    ])

    expect(images).toEqual([])
  })
})
