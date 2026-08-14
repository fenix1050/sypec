import { createProductImagePath, validateProductImage } from './product-image-validation'

type ProductImageActor = { role: string }

type ProductImageInput = {
  productId: string
  contentType: string
  bytes: Uint8Array
  altText?: string
}

type ProductImageAttachment = ProductImageInput & {
  path: string
  url: string
  verifiedAt: Date | null
  deletePendingAt: Date | null
}

type ProductImageRecord = { id: string; path: string | null }

export type ProductImagePort = {
  storage: {
    upload(path: string, bytes: Uint8Array, contentType: string): Promise<void>
    remove(path: string): Promise<void>
    publicUrl(path: string): string
  }
  images: {
    attach(image: ProductImageAttachment): Promise<void>
    saveCleanup(image: ProductImageAttachment): Promise<void>
    markDeletePending(id: string): Promise<ProductImageRecord>
    delete(id: string): Promise<void>
  }
}

function assertProductMediaActor(actor: ProductImageActor) {
  if (actor.role !== 'ADMIN' && actor.role !== 'EDITOR') throw new Error('Unauthorized')
}

function operationFailed(): never {
  throw new Error('Product image operation failed')
}

async function attachProductImage(
  actor: ProductImageActor,
  input: ProductImageInput,
  port: ProductImagePort
) {
  assertProductMediaActor(actor)
  const image = validateProductImage(input)
  const path = createProductImagePath(image.extension)
  const attachment: ProductImageAttachment = {
    ...input,
    contentType: image.contentType,
    path,
    url: port.storage.publicUrl(path),
    verifiedAt: new Date(),
    deletePendingAt: null,
  }

  try {
    await port.storage.upload(path, input.bytes, image.contentType)
  } catch {
    operationFailed()
  }

  try {
    await port.images.attach(attachment)
  } catch {
    try {
      await port.storage.remove(path)
    } catch {
      try {
        await port.images.saveCleanup({
          ...attachment,
          verifiedAt: null,
          deletePendingAt: new Date(),
        })
      } catch {
        // The adapter has no reliable state to persist if both systems are unavailable.
      }
    }
    operationFailed()
  }
}

export async function uploadProductImage(
  actor: ProductImageActor,
  input: ProductImageInput,
  port: ProductImagePort
) {
  await attachProductImage(actor, input, port)
}

export async function replaceProductImage(
  actor: ProductImageActor,
  input: ProductImageInput & { imageId: string },
  port: ProductImagePort
) {
  await attachProductImage(actor, input, port)

  let replaced: ProductImageRecord
  try {
    replaced = await port.images.markDeletePending(input.imageId)
    if (!replaced.path) operationFailed()
    await port.storage.remove(replaced.path)
    await port.images.delete(replaced.id)
  } catch {
    operationFailed()
  }
}

export async function deleteProductImage(
  actor: ProductImageActor,
  imageId: string,
  port: ProductImagePort
) {
  assertProductMediaActor(actor)

  try {
    const image = await port.images.markDeletePending(imageId)
    if (!image.path) operationFailed()
    await port.storage.remove(image.path)
    await port.images.delete(image.id)
  } catch {
    operationFailed()
  }
}
