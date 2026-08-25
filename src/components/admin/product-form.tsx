import { Button } from "@/components/ui/button";
import { Input, Label, Textarea } from "@/components/ui/input";
import type { Category, Product } from "@prisma/client";

export function ProductForm({
  action,
  categories,
  product,
}: {
  action: (formData: FormData) => void | Promise<void>;
  categories: Category[];
  product?: Pick<
    Product,
    | "id"
    | "name"
    | "slug"
    | "description"
    | "shortDescription"
    | "categoryId"
    | "priceCents"
    | "compareAtCents"
    | "materials"
    | "careInstructions"
    | "seoTitle"
    | "seoDescription"
    | "featured"
    | "bestseller"
    | "newArrival"
    | "limited"
    | "status"
  >;
}) {
  return (
    <form action={action} className="mt-8 max-w-xl space-y-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}
      <div>
        <Label htmlFor="name">Name</Label>
        <Input id="name" name="name" required defaultValue={product?.name} />
      </div>
      <div>
        <Label htmlFor="slug">Slug</Label>
        <Input id="slug" name="slug" defaultValue={product?.slug} />
      </div>
      <div>
        <Label htmlFor="shortDescription">Short description</Label>
        <Input
          id="shortDescription"
          name="shortDescription"
          required
          defaultValue={product?.shortDescription}
        />
      </div>
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          name="description"
          rows={5}
          required
          defaultValue={product?.description}
        />
      </div>
      <div>
        <Label htmlFor="categoryId">Category</Label>
        <select
          id="categoryId"
          name="categoryId"
          defaultValue={product?.categoryId ?? categories[0]?.id}
          className="w-full border border-line bg-paper px-3 py-3 text-sm"
        >
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
      </div>
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="priceCents">Price (cents)</Label>
          <Input
            id="priceCents"
            name="priceCents"
            type="number"
            required
            defaultValue={product?.priceCents ?? 6800}
          />
        </div>
        <div>
          <Label htmlFor="compareAtCents">Compare at (cents)</Label>
          <Input
            id="compareAtCents"
            name="compareAtCents"
            type="number"
            defaultValue={product?.compareAtCents ?? undefined}
          />
        </div>
      </div>
      <div>
        <Label htmlFor="materials">Materials</Label>
        <Input id="materials" name="materials" defaultValue={product?.materials ?? ""} />
      </div>
      <div>
        <Label htmlFor="careInstructions">Care</Label>
        <Input
          id="careInstructions"
          name="careInstructions"
          defaultValue={product?.careInstructions ?? ""}
        />
      </div>
      <div>
        <Label htmlFor="seoTitle">SEO title</Label>
        <Input id="seoTitle" name="seoTitle" defaultValue={product?.seoTitle ?? ""} />
      </div>
      <div>
        <Label htmlFor="seoDescription">SEO description</Label>
        <Input
          id="seoDescription"
          name="seoDescription"
          defaultValue={product?.seoDescription ?? ""}
        />
      </div>
      <div>
        <Label htmlFor="status">Status</Label>
        <select
          id="status"
          name="status"
          defaultValue={product?.status ?? "DRAFT"}
          className="w-full border border-line bg-paper px-3 py-3 text-sm"
        >
          <option value="DRAFT">Draft</option>
          <option value="ACTIVE">Active</option>
          <option value="ARCHIVED">Archived</option>
        </select>
      </div>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="featured" defaultChecked={product?.featured} /> Featured
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="bestseller" defaultChecked={product?.bestseller} /> Best seller
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="newArrival" defaultChecked={product?.newArrival} /> New
      </label>
      <label className="flex gap-2 text-sm">
        <input type="checkbox" name="limited" defaultChecked={product?.limited} /> Limited
      </label>
      <Button type="submit">Save product</Button>
    </form>
  );
}
