import { Button, PageHero, Section } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { MEMBERSHIP_TERMS } from "@/data/membershipTerms";
import { SITE } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";

export default function MembershipTermsPage() {
  const { t, language } = useLanguage();
  const m = t.membership;
  return (
    <>
      <Seo title={m.termsTitle} description={m.termsText} path="/membership/terms" />
      <PageHero title={m.termsTitle} description={m.termsText} />
      <Section>
        <div className="max-w-3xl space-y-12">
          {MEMBERSHIP_TERMS.map((s) => (
            <section key={s.title.en}>
              <h2 className="text-h2 text-forest">{s.title[language]}</h2>
              <ul className="mt-5 list-disc space-y-3 pl-5 text-ink/85 marker:text-gold-deep">{s.points.map((p) => <li key={p.en}>{p[language]}</li>)}</ul>
            </section>
          ))}
          <p className="text-ink/85">{m.termsContact} <a href={`mailto:${SITE.email}`} className="font-semibold text-forest underline decoration-gold underline-offset-4 wrap-anywhere">{SITE.email}</a></p>
          <Button to="/membership" variant="outline">{t.nav.membership}</Button>
        </div>
      </Section>
    </>
  );
}
