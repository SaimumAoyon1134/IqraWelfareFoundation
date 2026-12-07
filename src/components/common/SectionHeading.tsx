import type { ReactNode } from "react";
import { cn } from "@/utils/cn";

interface Props {
  id?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
  tone?: "dark" | "light";
  as?: "h1" | "h2" | "h3";
  className?: string;
}

export function SectionHeading({ id, title, description, align = "left", tone = "dark", as: Tag = "h2", className }: Props) {
  const light = tone === "light";
  return (
    <header className={cn("max-w-2xl", align === "center" && "mx-auto text-center", className)}>
      <Tag id={id} className={cn(Tag === "h1" ? "text-h1" : "text-h2", light ? "text-white" : "text-forest")}>{title}</Tag>
      <span aria-hidden className={cn("mt-5 block h-1 w-14 rounded-full bg-gold", align === "center" && "mx-auto")} />
      {description && <p className={cn("text-lead mt-5", light ? "text-white/85" : "text-ink/75")}>{description}</p>}
    </header>
  );
}
