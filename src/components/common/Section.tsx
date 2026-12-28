import type { ReactNode } from "react";
import { Container } from "./Container";
import { cn } from "@/utils/cn";

type Tone = "paper" | "white" | "mist" | "forest";
const tones: Record<Tone, string> = {
  paper: "bg-paper",
  white: "bg-white",
  mist: "bg-mist",
  forest: "bg-forest text-white",
};

/** Consistent vertical rhythm for every page section. */
export function Section({ tone = "paper", id, className, children, labelledBy }: {
  tone?: Tone; id?: string; className?: string; children: ReactNode; labelledBy?: string;
}) {
  return (
    <section id={id} aria-labelledby={labelledBy} className={cn("py-16 sm:py-20 lg:py-28", tones[tone], className)}>
      <Container>{children}</Container>
    </section>
  );
}
