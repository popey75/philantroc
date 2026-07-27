"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, Dumbbell, LineChart, Camera } from "lucide-react";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/dashboard", label: "Accueil", icon: LayoutDashboard, enabled: true },
  { href: "/training", label: "Entraînement", icon: Dumbbell, enabled: true },
  { href: "/progress", label: "Progression", icon: LineChart, enabled: false },
  { href: "/body-scan", label: "Body Scan", icon: Camera, enabled: false },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="sticky bottom-0 border-t border-border bg-background/95 backdrop-blur px-2 py-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
      <div className="mx-auto flex max-w-md items-center justify-around">
        {NAV_ITEMS.map(({ href, label, icon: Icon, enabled }) => {
          const active = pathname.startsWith(href);
          if (!enabled) {
            return (
              <div
                key={href}
                className="flex flex-col items-center gap-1 px-3 py-1.5 text-muted opacity-40"
              >
                <Icon size={22} />
                <span className="text-[11px]">{label}</span>
              </div>
            );
          }
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex flex-col items-center gap-1 px-3 py-1.5 rounded-xl transition-colors",
                active ? "text-accent" : "text-muted hover:text-foreground"
              )}
            >
              <Icon size={22} />
              <span className="text-[11px]">{label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
