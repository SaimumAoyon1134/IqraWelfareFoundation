import { useState } from "react";
import { Heart } from "lucide-react";
import {
  Badge, Button, Card, EmptyState, ErrorState, LanguageToggle, LazyImage, Logo, Modal,
  ProgressBar, Reveal, Section, SectionHeading, SkeletonCard,
} from "@/components/common";
import { Seo } from "@/components/common/Seo";

const SAMPLE =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 800 500'><rect width='800' height='500' fill='#eef4ef'/><circle cx='400' cy='250' r='90' fill='#14532D'/><circle cx='400' cy='250' r='40' fill='#D4A017'/></svg>`,
  );

const COLORS = [
  ["Deep Green", "#14532D", "bg-forest text-white"],
  ["Emerald", "#16A34A", "bg-emerald text-white"],
  ["Golden", "#D4A017", "bg-gold text-ink"],
  ["Gold for text", "#85620A", "bg-gold-deep text-white"],
  ["Off White", "#FAFAF7", "bg-paper text-ink ring-1 ring-forest/15"],
  ["Ink", "#1B2A22", "bg-ink text-white"],
  ["Mist", "#EEF4EF", "bg-mist text-ink"],
] as const;

export default function DesignSystemPage() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Seo title="Design System" path="/design-system" noIndex />
      <Section tone="white">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <Logo />
          <LanguageToggle />
        </div>
        <SectionHeading as="h1" className="mt-12" title="Design system" description="Tokens and reusable components for every page. Internal reference only; remove the route before launch." />
      </Section>

      <Section>
        <SectionHeading title="Color" />
        <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-7">
          {COLORS.map(([name, hex, cls]) => (
            <div key={hex} className={`rounded-xl p-4 pt-14 ${cls}`}>
              <p className="font-semibold">{name}</p>
              <p className="text-sm opacity-80">{hex}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 max-w-2xl text-ink/70">Gold carries dark green text, never white. Gold text on light backgrounds uses the deeper gold. Emerald is for fills and large text only; small green text uses Deep Green to keep 4.5:1 contrast.</p>
      </Section>

      <Section tone="white">
        <SectionHeading title="Typography" />
        <div className="mt-8 space-y-4">
          <p className="text-h1 text-forest">Serving the Humanity</p>
          <p className="text-h2 text-forest">মানবতার সেবায়</p>
          <p className="text-h3 text-forest">Heading three for cards and panels</p>
          <p className="text-lead max-w-2xl text-ink/80">Lead paragraph. Body copy stays under 70 characters per line for comfortable reading, in both English and Bangla.</p>
        </div>
      </Section>

      <Section>
        <SectionHeading title="Buttons and badges" />
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Button leftIcon={<Heart aria-hidden className="h-5 w-5" />}>Donate Now</Button>
          <Button variant="gold">Volunteer</Button>
          <Button variant="outline">Learn More</Button>
          <Button variant="ghost">Read more</Button>
          <Button disabled>Disabled</Button>
          <span className="rounded-full bg-forest p-1"><Button variant="outline-light" size="sm">On dark</Button></span>
        </div>
        <div className="mt-6 flex gap-3"><Badge>Education</Badge><Badge tone="gold">Ongoing</Badge><Badge tone="dark">New</Badge></div>
      </Section>

      <Section tone="mist">
        <SectionHeading title="Cards, images and progress" />
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <Reveal>
            <Card interactive>
              <LazyImage src={SAMPLE} alt="Sample illustration" aspect="aspect-[16/10]" />
              <div className="space-y-3 p-5">
                <Badge tone="gold">Placeholder</Badge>
                <h3 className="text-h3 text-forest">Sample campaign title</h3>
                <p className="text-ink/75">Placeholder text. Real figures appear only after the foundation verifies them.</p>
                <ProgressBar value={35} max={100} label="Sample progress" />
              </div>
            </Card>
          </Reveal>
          <Card><LazyImage src="/missing.jpg" alt="Broken image demo" aspect="aspect-[16/10]" /><p className="p-5 text-ink/75">Image error state</p></Card>
          <SkeletonCard />
        </div>
      </Section>

      <Section tone="white">
        <SectionHeading title="Feedback and overlays" />
        <div className="mt-8 grid gap-6 md:grid-cols-2">
          <ErrorState message="The news could not be loaded." onRetry={() => undefined} />
          <EmptyState />
        </div>
        <Button className="mt-8" variant="outline" onClick={() => setOpen(true)}>Open modal</Button>
        <Modal open={open} onClose={() => setOpen(false)} title="Modal title">
          <p className="text-ink/75">Press Esc, click the backdrop, or use the close button. Focus stays inside and returns to the trigger.</p>
        </Modal>
      </Section>
    </>
  );
}
