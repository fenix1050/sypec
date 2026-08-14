import Link from 'next/link'
import { MoneyInput } from '@/components/ui/money-input'
import { formatGs } from '@/utils/currency'
import {
  createCategory,
  createProduct,
  deleteProduct,
  deleteProductImage,
  replaceProductImage,
  updateProduct,
  uploadProductImage,
} from './actions'

type ProductManagementProps = {
  categories: Array<{ id: string; name: string }>
  products: Array<{
    id: string
    name: string
    slug: string
    description: string
    basePrice: number
    wholesalePrice: number | null
    wholesaleMinQuantity: number | null
    promoPrice: number | null
    promoStartsAt: Date | null
    promoEndsAt: Date | null
    stock: number
    trackStock: boolean
    featured: boolean
    active: boolean
    categoryId: string
    category: { name: string }
    images: Array<{ id: string; altText: string | null; storagePath: string | null }>
  }>
  editProductId?: string
}

function formatDateInput(value: Date | null) {
  return value ? value.toISOString().slice(0, 10) : ''
}

export function ProductManagement({ categories, products, editProductId }: ProductManagementProps) {
  const editingProduct = products.find((product) => product.id === editProductId)
  const formAction = editingProduct ? updateProduct : createProduct

  return (
    <div className="grid gap-8 xl:grid-cols-[380px_1fr]">
      <div className="grid h-fit gap-5">
        <form
          key={editingProduct?.id ?? 'new-product'}
          action={formAction}
          className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
        >
          {editingProduct ? (
            <input type="hidden" name="productId" value={editingProduct.id} />
          ) : null}
          <div className="flex items-start justify-between gap-4">
            <h2 className="text-xl font-bold text-slate-950">
              {editingProduct ? 'Editar producto' : 'Nuevo producto'}
            </h2>
            {editingProduct ? (
              <Link href="/admin/products" className="text-sm font-semibold text-brand-700">
                Cancelar
              </Link>
            ) : null}
          </div>
          <div className="mt-5 grid gap-4">
            <input
              name="name"
              required
              placeholder="Nombre"
              defaultValue={editingProduct?.name ?? ''}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <input
              name="slug"
              required
              placeholder="slug-del-producto"
              defaultValue={editingProduct?.slug ?? ''}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <textarea
              name="description"
              required
              placeholder="Descripción"
              rows={4}
              defaultValue={editingProduct?.description ?? ''}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <MoneyInput
              key={`basePrice-${editingProduct?.id ?? 'new'}-${editingProduct?.basePrice ?? ''}`}
              name="basePrice"
              required
              placeholder="Precio en Gs"
              defaultValue={editingProduct?.basePrice ?? ''}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <input
              name="stock"
              required
              type="number"
              min="0"
              placeholder="Stock"
              defaultValue={editingProduct?.stock ?? 0}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <select
              name="categoryId"
              required
              defaultValue={editingProduct?.categoryId ?? ''}
              className="rounded-xl border border-slate-300 px-4 py-3"
            >
              <option value="">Categoría</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
            {categories.length === 0 ? (
              <p className="rounded-2xl bg-amber-50 px-4 py-3 text-sm text-amber-900">
                Creá una categoría antes de cargar productos.
              </p>
            ) : null}
            <div className="grid gap-3 rounded-2xl border border-slate-100 p-4">
              <p className="text-sm font-semibold text-slate-950">Promoción</p>
              <MoneyInput
                key={`promoPrice-${editingProduct?.id ?? 'new'}-${editingProduct?.promoPrice ?? ''}`}
                name="promoPrice"
                placeholder="Precio promocional en Gs"
                defaultValue={editingProduct?.promoPrice ?? ''}
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  name="promoStartsAt"
                  type="date"
                  defaultValue={formatDateInput(editingProduct?.promoStartsAt ?? null)}
                  className="rounded-xl border border-slate-300 px-4 py-3"
                />
                <input
                  name="promoEndsAt"
                  type="date"
                  defaultValue={formatDateInput(editingProduct?.promoEndsAt ?? null)}
                  className="rounded-xl border border-slate-300 px-4 py-3"
                />
              </div>
            </div>
            <div className="grid gap-3 rounded-2xl border border-slate-100 p-4">
              <p className="text-sm font-semibold text-slate-950">Mayorista</p>
              <MoneyInput
                key={`wholesalePrice-${editingProduct?.id ?? 'new'}-${editingProduct?.wholesalePrice ?? ''}`}
                name="wholesalePrice"
                placeholder="Precio mayorista en Gs"
                defaultValue={editingProduct?.wholesalePrice ?? ''}
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
              <input
                name="wholesaleMinQuantity"
                type="number"
                min="1"
                placeholder="Cantidad mínima"
                defaultValue={editingProduct?.wholesaleMinQuantity ?? ''}
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                name="trackStock"
                type="checkbox"
                defaultChecked={editingProduct?.trackStock ?? true}
              />{' '}
              Controlar stock
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                name="featured"
                type="checkbox"
                defaultChecked={editingProduct?.featured ?? false}
              />{' '}
              Destacado
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                name="active"
                type="checkbox"
                defaultChecked={editingProduct?.active ?? true}
              />{' '}
              Activo
            </label>
            <button className="rounded-full bg-brand-700 px-5 py-3 font-semibold text-white">
              {editingProduct ? 'Guardar cambios' : 'Crear producto'}
            </button>
          </div>
        </form>
        {editingProduct ? (
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-xl font-bold text-slate-950">Imágenes</h2>
            <form action={uploadProductImage} className="mt-4 grid gap-3">
              <input type="hidden" name="productId" value={editingProduct.id} />
              <input name="image" type="file" accept="image/jpeg,image/png,image/webp" required />
              <input
                name="altText"
                placeholder="Texto alternativo opcional"
                className="rounded-xl border border-slate-300 px-4 py-3"
              />
              <button className="rounded-full border border-brand-700 px-5 py-3 font-semibold text-brand-700">
                Agregar imagen
              </button>
            </form>
            <div className="mt-5 grid gap-3">
              {editingProduct.images.map((image) => (
                <div key={image.id} className="rounded-xl border border-slate-100 p-3">
                  <p className="text-sm text-slate-600">
                    {image.altText || image.storagePath || 'Imagen heredada'}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3">
                    <form action={replaceProductImage} className="flex gap-2">
                      <input type="hidden" name="productId" value={editingProduct.id} />
                      <input type="hidden" name="imageId" value={image.id} />
                      <input
                        name="image"
                        type="file"
                        accept="image/jpeg,image/png,image/webp"
                        required
                      />
                      <button className="font-semibold text-brand-700">Reemplazar</button>
                    </form>
                    <form action={deleteProductImage}>
                      <input type="hidden" name="imageId" value={image.id} />
                      <button className="font-semibold text-red-700">Eliminar</button>
                    </form>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ) : null}
        <details className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <summary className="cursor-pointer list-none rounded-full border border-brand-700 px-5 py-3 text-center font-semibold text-brand-700 marker:hidden">
            Nueva categoría
          </summary>
          <form action={createCategory} className="mt-5 grid gap-4">
            <input
              name="name"
              required
              placeholder="Nombre"
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <input
              name="slug"
              required
              placeholder="slug-de-categoria"
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <textarea
              name="description"
              placeholder="Descripción opcional"
              rows={3}
              className="rounded-xl border border-slate-300 px-4 py-3"
            />
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input name="active" type="checkbox" defaultChecked /> Activa
            </label>
            <button className="rounded-full border border-brand-700 px-5 py-3 font-semibold text-brand-700">
              Crear categoría
            </button>
          </form>
        </details>
      </div>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">Productos</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-3">Nombre</th>
                <th className="py-3">Categoría</th>
                <th className="py-3">Base</th>
                <th className="py-3">Promo</th>
                <th className="py-3">Mayorista</th>
                <th className="py-3">Stock</th>
                <th className="py-3">Estado</th>
                <th className="py-3">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="py-3 font-semibold text-slate-950">{product.name}</td>
                  <td className="py-3 text-slate-600">{product.category.name}</td>
                  <td className="py-3 text-slate-600">{formatGs(product.basePrice)}</td>
                  <td className="py-3 text-slate-600">
                    {product.promoPrice ? formatGs(product.promoPrice) : '-'}
                  </td>
                  <td className="py-3 text-slate-600">
                    {product.wholesalePrice && product.wholesaleMinQuantity
                      ? `${formatGs(product.wholesalePrice)} / ${product.wholesaleMinQuantity}+`
                      : '-'}
                  </td>
                  <td className="py-3 text-slate-600">
                    {product.trackStock ? product.stock : 'No controlado'}
                  </td>
                  <td className="py-3 text-slate-600">
                    {product.active ? 'Activo' : 'Oculto'}
                    {product.featured ? ' / Destacado' : ''}
                  </td>
                  <td className="py-3">
                    <div className="flex items-center gap-3">
                      <Link
                        href={`/admin/products?edit=${product.id}`}
                        className="font-semibold text-brand-700"
                      >
                        Editar
                      </Link>
                      <form action={deleteProduct}>
                        <input type="hidden" name="productId" value={product.id} />
                        <button className="font-semibold text-red-700">Eliminar</button>
                      </form>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
