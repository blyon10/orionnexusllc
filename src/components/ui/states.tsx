import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  body,
  children,
  className,
}: {
  title: string;
  body: string;
  children?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("border border-line px-8 py-16 text-center", className)}>
      <h2 className="font-display text-3xl">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-sm leading-6 text-ink-soft">{body}</p>
      {children ? <div className="mt-6">{children}</div> : null}
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <div className={cn("animate-pulse bg-paper-2", className)} />;
}
