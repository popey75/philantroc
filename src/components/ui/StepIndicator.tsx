import { cn } from "@/lib/utils";

export function StepIndicator({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex items-center gap-1.5">
      {Array.from({ length: total }).map((_, i) => (
        <div
          key={i}
          className={cn(
            "h-1.5 flex-1 rounded-full transition-colors",
            i <= step ? "bg-accent" : "bg-surface-elevated"
          )}
        />
      ))}
    </div>
  );
}
