import { ProductList } from "@/features/catalog/product-list";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await prisma.product.findMany({
    where: { active: true },
    include: { category: true },
    orderBy: { name: "asc" }
  });

  return (
    <main className="mx-auto max-w-6xl px-5 py-12">
      <p className="text-sm font-bold uppercase tracking-[0.25em] text-brand-700">Catálogo</p>
      <h1 className="mt-2 text-4xl font-black text-slate-950">Productos disponibles</h1>
      <div className="mt-8">
        <ProductList products={products} />
      </div>
    </main>
  );
}
