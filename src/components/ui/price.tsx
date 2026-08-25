import { formatMoney, isOnSale } from "@/lib/commerce/money";
import { cn } from "@/lib/utils";

export function PriceDisplay({
  priceCents,
  compareAtCents,
  className,
}: {
  priceCents: number;
  compareAtCents?: number | null;
  className?: string;
}) {
  const sale = isOnSale(priceCents, compareAtCents);
  return (
    <p className={cn("flex items-baseline gap-2 text-sm", className)}>
      <span className={sale ? "text-sale" : "text-ink"}>
        {formatMoney(priceCents)}
      </span>
      {sale && compareAtCents ? (
        <span className="text-ink-soft line-through">
          {formatMoney(compareAtCents)}
        </span>
      ) : null}
    </p>
  );
}
