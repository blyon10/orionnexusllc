import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { saveProduct } from "@/app/admin/actions";
import { ProductForm } from "@/components/admin/product-form";

export default async function NewProductPage() {
  await requireAdmin();
  const categories = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <div>
      <h1 className="font-display text-4xl">New product</h1>
      <ProductForm action={saveProduct} categories={categories} />
    </div>
  );
}
