import { Link } from "react-router-dom";
import { MembershipForm, PaymentNumber } from "@/components/membership";
import { PageHero, Reveal, RevealItem, RevealList, Section, SectionHeading } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { MEMBERSHIP_FEE } from "@/data/membership";
import { useLanguage } from "@/hooks/useLanguage";
import { formatNumber } from "@/utils/format";

export default function MembershipPage() {
  const { t, language } = useLanguage();
  const m = t.membership;
  const fee = m.feeValue.replace("{amount}", formatNumber(MEMBERSHIP_FEE, language));
  const facts = [[m.facts.fee, fee], [m.facts.type, t.members.type], [m.facts.method, m.facts.methodValue], [m.facts.approval, m.facts.approvalValue]] as const;
  const steps = [m.steps.pay, m.steps.apply, m.steps.verify, m.steps.confirm];
  return (
    <>
      <Seo title={m.title} description={m.text} path="/membership" />
      <PageHero title={m.title} description={m.text} />

      <Section tone="white" className="py-10! sm:py-12! lg:py-14!">
        <dl className="grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:grid-cols-4">
          {facts.map(([label, value]) => (
            <div key={label} className="border-l-2 border-gold pl-4">
              <dt className="text-sm text-ink/70">{label}</dt>
              <dd className="mt-1 font-display text-xl font-semibold text-forest">{value}</dd>
            </div>
          ))}
        </dl>
      </Section>

      <Section labelledBy="steps-title">
        <SectionHeading id="steps-title" title={m.steps.title} />
        <RevealList as="ol" className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:mt-14 lg:grid-cols-4">
          {steps.map((s, i) => (
            <RevealItem key={s.title}>
              <div aria-hidden className="flex items-center gap-4">
                <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-forest font-display text-xl font-semibold text-white">{formatNumber(i + 1, language)}</span>
                <span className="h-px flex-1 bg-gold/60" />
              </div>
              <h3 className="text-h3 mt-5 text-forest">{s.title}</h3>
              <p className="mt-2 text-ink/80">{s.text.replace("{fee}", fee)}</p>
              {i === 0 && <div className="mt-4"><PaymentNumber /></div>}
            </RevealItem>
          ))}
        </RevealList>
        <p className="mt-12 max-w-3xl border-l-2 border-gold pl-4 text-ink/85">{m.steps.note}</p>
      </Section>

      <Section tone="white" id="apply" labelledBy="apply-title">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.6fr)] lg:gap-16">
          <div>
            <SectionHeading id="apply-title" title={m.form.title} description={m.form.text} />
            <p className="mt-6 text-ink/80">{m.form.help} <Link to="/contact" className="font-semibold text-forest underline decoration-gold underline-offset-4">{t.nav.contact}</Link></p>
          </div>
          <Reveal><MembershipForm /></Reveal>
        </div>
      </Section>
    </>
  );
}
