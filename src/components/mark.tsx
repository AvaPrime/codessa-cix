import { cn } from "@/lib/utils";

export function CixMark({ className }: { className?: string }) {
  return (
    <span className={cn("inline-flex items-baseline gap-2.5", className)}>
      <span className="font-display text-[1.35rem] leading-none tracking-tight text-fg">
        CIX
      </span>
      <span className="hidden font-mono text-[10px] uppercase tracking-[0.22em] text-muted sm:inline">
        Exchange
      </span>
    </span>
  );
}
