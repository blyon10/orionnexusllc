import { cn } from "@/lib/utils";

export function Input({
  className,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      className={cn(
        "w-full border border-line bg-paper px-3 py-3 text-sm text-ink placeholder:text-ink-soft focus:border-ink",
        className,
      )}
      {...props}
    />
  );
}

export function Label({
  className,
  ...props
}: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn(
        "mb-2 block text-[11px] uppercase tracking-[0.18em] text-ink-soft",
        className,
      )}
      {...props}
    />
  );
}

export function Textarea({
  className,
  ...props
}: React.TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <textarea
      className={cn(
        "w-full border border-line bg-paper px-3 py-3 text-sm text-ink placeholder:text-ink-soft focus:border-ink",
        className,
      )}
      {...props}
    />
  );
}
