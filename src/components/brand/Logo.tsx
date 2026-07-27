import { cn } from "@/lib/utils";

export function Logo({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn("h-8 w-auto", className)}
      role="img"
      aria-label="PHILANTHRO"
    >
      <text
        x="0"
        y="42"
        fontFamily="var(--font-space-grotesk), sans-serif"
        fontWeight="700"
        fontSize="40"
        letterSpacing="1"
        fill="currentColor"
      >
        PHILANTHRO
      </text>
      <rect x="2" y="50" width="34" height="4" rx="2" className="fill-accent" />
    </svg>
  );
}
