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
  /** A link to the full list. Sits opposite the title on wide screens and under it on phones. */
  action?: ReactNode;
}

export function SectionHeading({ id, title, description, align = "left", tone = "dark", as: Tag = "h2", className, action }: Props) {
  const light = tone === "light";
  const text = (
    <>
      <Tag id={id} className={cn(Tag === "h1" ? "text-title" : "text-h2", light ? "text-white" : "text-forest")}>{title}</Tag>
      {description && <p className={cn("text-lead mt-4 max-w-2xl", align === "center" && "mx-auto", light ? "text-white/85" : "text-ink/75")}>{description}</p>}
    </>
  );
  if (action) {
    return (
      <header className={cn("flex flex-col items-start gap-6 md:flex-row md:items-end md:justify-between md:gap-12", className)}>
        <div className="max-w-3xl">{text}</div>
        <div className="shrink-0">{action}</div>
      </header>
    );
  }
  return <header className={cn("max-w-3xl", align === "center" && "mx-auto text-center", className)}>{text}</header>;
}
