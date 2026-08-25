import { cn } from "@/lib/utils";

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost" | "danger";
  size?: "sm" | "md";
};

export function Button({
  className,
  variant = "primary",
  size = "md",
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "inline-flex items-center justify-center gap-2 uppercase tracking-[0.18em] transition-colors disabled:cursor-not-allowed disabled:opacity-50",
        size === "sm" ? "px-4 py-2 text-[10px]" : "px-6 py-3.5 text-[11px]",
        variant === "primary" && "bg-ink text-paper hover:bg-olive",
        variant === "secondary" && "border border-ink bg-transparent text-ink hover:bg-ink hover:text-paper",
        variant === "ghost" && "text-ink hover:text-olive",
        variant === "danger" && "bg-sale text-paper hover:opacity-90",
        className,
      )}
      {...props}
    />
  );
}
