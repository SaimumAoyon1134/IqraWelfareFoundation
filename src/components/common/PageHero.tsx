import type { ReactNode } from "react";
import { GeometricPattern } from "@/components/quran/GeometricPattern";
import { Container } from "./Container";
import { SectionHeading } from "./SectionHeading";

/** Title band at the top of every inner page. The page's single <h1>. */
export function PageHero({ title, description }: { title: ReactNode; description?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden bg-forest-dark py-14 text-white sm:py-20 lg:py-24">
      {/* The star lattice fades in from the far side, so it never runs behind the title. */}
      <div aria-hidden className="absolute inset-y-0 right-0 -z-10 w-full opacity-60 [mask-image:linear-gradient(to_left,black,transparent_70%)] sm:w-3/5 sm:opacity-100">
        <GeometricPattern className="text-gold opacity-25" />
      </div>
      <Container>
        <SectionHeading as="h1" tone="light" title={title} description={description} />
      </Container>
    </section>
  );
}
