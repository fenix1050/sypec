import { ProductManagement } from "@/features/admin/product-management";
import { prisma } from "@/lib/db/prisma";

export const dynamic = "force-dynamic";

export default async function AdminProductsPage() {
  const [categories, products] = await Promise.all([
    prisma.category.findMany({ orderBy: { name: "asc" } }),
    prisma.product.findMany({ include: { category: true }, orderBy: { createdAt: "desc" } })
  ]);

  return <ProductManagement categories={categories} products={products} />;
}
