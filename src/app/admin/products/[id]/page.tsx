import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/admin";
import { prisma } from "@/lib/db";
import { archiveProduct, saveProduct, updateVariantInventory } from "../../actions";
import { ProductForm } from "@/components/admin/product-form";
import { Button } from "@/components/ui/button";

export default async function EditProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    prisma.product.findUnique({
      where: { id },
      include: { variants: true, images: true },
    }),
    prisma.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();
  return (
    <div className="grid gap-12 lg:grid-cols-2">
      <div>
        <h1 className="font-display text-4xl">{product.name}</h1>
        <ProductForm action={saveProduct} categories={categories} product={product} />
        <form action={archiveProduct.bind(null, product.id)} className="mt-4">
          <Button variant="danger" type="submit">
            Archive
          </Button>
        </form>
      </div>
      <div>
        <h2 className="font-display text-3xl">Inventory</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {product.variants.map((variant) => (
            <li key={variant.id} className="flex items-center justify-between gap-3 border-b border-line py-2">
              <span>
                {variant.color} / {variant.size} · {variant.sku}
              </span>
              <form
                action={async (formData) => {
                  "use server";
                  await updateVariantInventory(
                    variant.id,
                    Number(formData.get("inventory")),
                  );
                }}
                className="flex items-center gap-2"
              >
                <input
                  name="inventory"
                  type="number"
                  defaultValue={variant.inventory}
                  className="w-20 border border-line px-2 py-1"
                />
                <button type="submit" className="text-[11px] uppercase tracking-[0.14em]">
                  Save
                </button>
              </form>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
