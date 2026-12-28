import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

const tones = {
  green: "bg-mist text-forest",
  gold: "bg-gold-soft text-ink",
  dark: "bg-forest text-white",
} as const;

export function Badge({ tone = "green", children, className }: { tone?: keyof typeof tones; children: ReactNode; className?: string }) {
  return <span className={cn("inline-flex items-center rounded-lg px-2.5 py-0.5 text-sm font-semibold", tones[tone], className)}>{children}</span>;
}
