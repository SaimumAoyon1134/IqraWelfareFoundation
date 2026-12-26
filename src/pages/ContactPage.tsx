import { MapPin } from "lucide-react";
import { Card, ContactDetails, PageHero, Section, SectionHeading } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { ContactForm } from "@/components/donations";
import { SITE } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";

export default function ContactPage() {
  const { t } = useLanguage();
  const c = t.contactPage;
  return (
    <>
      <Seo title={t.nav.contact} description={c.description} path="/contact" />
      <PageHero title={t.nav.contact} description={c.description} />

      <Section>
        <div className="grid gap-8 lg:grid-cols-3">
          <Card className="p-6 sm:p-10 lg:col-span-2">
            <h2 className="text-h2 text-forest">{c.formTitle}</h2>
            <p className="mb-8 mt-3 text-ink/75">{c.formText}</p>
            <ContactForm />
          </Card>
          <aside className="self-start rounded-2xl bg-white p-6 shadow-soft ring-1 ring-forest/8 sm:p-8">
            <h2 className="text-h3 mb-6 text-forest">{c.infoTitle}</h2>
            <ContactDetails />
          </aside>
        </div>
      </Section>

      <Section tone="white" labelledBy="map-title">
        <SectionHeading id="map-title" title={c.mapTitle} />
        <div className="mt-10 overflow-hidden rounded-3xl bg-mist">
          {SITE.mapEmbedUrl ? (
            <iframe src={SITE.mapEmbedUrl} title={c.mapFrame} loading="lazy" referrerPolicy="no-referrer-when-downgrade" allowFullScreen className="aspect-[16/9] w-full border-0 sm:aspect-[21/9]" />
          ) : (
            <div className="grid aspect-[16/9] place-content-center justify-items-center gap-3 p-6 text-center text-forest/70 sm:aspect-[21/9]">
              <MapPin aria-hidden className="h-10 w-10" />
              <p className="max-w-md">{c.mapPending}</p>
            </div>
          )}
        </div>
      </Section>
    </>
  );
}
