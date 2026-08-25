import { cn } from "@/lib/utils";

export function Badge({
  children,
  tone = "ink",
  className,
}: {
  children: React.ReactNode;
  tone?: "ink" | "sale" | "olive";
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex px-2 py-1 text-[10px] uppercase tracking-[0.16em]",
        tone === "ink" && "bg-ink text-paper",
        tone === "sale" && "bg-sale text-paper",
        tone === "olive" && "bg-olive text-paper",
        className,
      )}
    >
      {children}
    </span>
  );
}
