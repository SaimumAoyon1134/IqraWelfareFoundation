import type { ReactNode } from "react";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

/** Title band at the top of every inner page. The page's single <h1>. */
export function PageHero({ title, description }: { title: ReactNode; description?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-forest py-16 text-white sm:py-24">
      <div aria-hidden className="absolute -right-24 -top-28 h-80 w-80 rounded-full bg-white/5" />
      <div aria-hidden className="absolute -bottom-32 right-40 h-64 w-64 rounded-full bg-gold/10" />
      <Container className="relative">
        <SectionHeading as="h1" tone="light" title={title} description={description} />
      </Container>
    </section>
  );
}
