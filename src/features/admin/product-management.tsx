import { formatGs } from '@/utils/currency'
import { createProduct } from './actions'

type ProductManagementProps = {
  categories: Array<{ id: string; name: string }>
  products: Array<{
    id: string
    name: string
    slug: string
    basePrice: number
    stock: number
    trackStock: boolean
    active: boolean
    category: { name: string }
  }>
}

export function ProductManagement({ categories, products }: ProductManagementProps) {
  return (
    <div className="grid gap-8 xl:grid-cols-[380px_1fr]">
      <form
        action={createProduct}
        className="h-fit rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        <h2 className="text-xl font-bold text-slate-950">Nuevo producto</h2>
        <div className="mt-5 grid gap-4">
          <input
            name="name"
            required
            placeholder="Nombre"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <input
            name="slug"
            required
            placeholder="slug-del-producto"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <textarea
            name="description"
            required
            placeholder="Descripción"
            rows={4}
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <input
            name="basePrice"
            required
            type="number"
            min="1"
            placeholder="Precio en Gs"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <input
            name="stock"
            required
            type="number"
            min="0"
            placeholder="Stock"
            className="rounded-xl border border-slate-300 px-4 py-3"
          />
          <select
            name="categoryId"
            required
            className="rounded-xl border border-slate-300 px-4 py-3"
          >
            <option value="">Categoría</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input name="trackStock" type="checkbox" defaultChecked /> Controlar stock
          </label>
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input name="active" type="checkbox" defaultChecked /> Activo
          </label>
          <button className="rounded-full bg-brand-700 px-5 py-3 font-semibold text-white">
            Crear producto
          </button>
        </div>
      </form>
      <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
        <h2 className="text-xl font-bold text-slate-950">Productos</h2>
        <div className="mt-5 overflow-x-auto">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="text-slate-500">
              <tr>
                <th className="py-3">Nombre</th>
                <th className="py-3">Categoría</th>
                <th className="py-3">Precio</th>
                <th className="py-3">Stock</th>
                <th className="py-3">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product.id}>
                  <td className="py-3 font-semibold text-slate-950">{product.name}</td>
                  <td className="py-3 text-slate-600">{product.category.name}</td>
                  <td className="py-3 text-slate-600">{formatGs(product.basePrice)}</td>
                  <td className="py-3 text-slate-600">
                    {product.trackStock ? product.stock : 'No controlado'}
                  </td>
                  <td className="py-3 text-slate-600">{product.active ? 'Activo' : 'Oculto'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
