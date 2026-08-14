export type PublicProductImage = {
  url: string
  altText: string | null
}

type ProductImageRecord = PublicProductImage & {
  sortOrder: number
  storagePath: string | null
  storageVerifiedAt: Date | null
  storageDeletePendingAt: Date | null
}

export function projectPublicProductImages(images: ProductImageRecord[]): PublicProductImage[] {
  return images
    .filter((image) => {
      if (image.url === '') return false

      const isLegacy =
        image.storagePath === null &&
        image.storageVerifiedAt === null &&
        image.storageDeletePendingAt === null

      return (
        isLegacy ||
        (image.storagePath !== null &&
          image.storageVerifiedAt !== null &&
          image.storageDeletePendingAt === null)
      )
    })
    .sort((left, right) => left.sortOrder - right.sortOrder)
    .map(({ url, altText }) => ({ url, altText }))
}
