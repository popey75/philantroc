import { cn } from "@/lib/utils";
import type { HTMLAttributes } from "react";

export function Card({ className, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "rounded-3xl bg-surface border border-border p-6 shadow-[0_8px_30px_rgba(0,0,0,0.25)]",
        className
      )}
      {...props}
    />
  );
}
