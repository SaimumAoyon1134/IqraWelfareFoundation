import { useId, useState } from "react";
import { Button, Card, Section, SectionHeading, inputClass } from "@/components/common";
import { DONATION_PRESETS, MAX_DONATION, MIN_DONATION } from "@/data/donation";
import { useActivities } from "@/context/ActivitiesContext";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import { formatCurrency } from "@/utils/format";

type Choice = number | "custom" | null;

/** Accepts Bangla digits, commas and spaces: "১,০০০" -> 1000. Returns null when not a valid whole amount. */
function parseAmount(raw: string): number | null {
  const ascii = raw.replace(/[০-৯]/g, (d) => String("০১২৩৪৫৬৭৮৯".indexOf(d))).replace(/[,\s]/g, "");
  if (!/^\d+$/.test(ascii)) return null;
  const n = Number(ascii);
  return n >= MIN_DONATION && n <= MAX_DONATION ? n : null;
}

/**
 * Amount + purpose chooser. It only summarises the choice and points to the verified methods:
 * it does not take payment and never confirms one.
 */
export function DonationCalculator() {
  const { t, language } = useLanguage();
  const d = t.donatePage;
  const { activities } = useActivities();
  const [choice, setChoice] = useState<Choice>(null);
  const [custom, setCustom] = useState("");
  const [purpose, setPurpose] = useState("general");
  const groupId = useId();
  const customId = useId();
  const purposeId = useId();

  const amount = choice === "custom" ? parseAmount(custom) : choice;
  const customInvalid = choice === "custom" && custom.trim() !== "" && amount === null;
  const purposeLabel = purpose === "general" ? d.generalFund : activities.find((a) => a.slug === purpose)?.title[language] ?? d.generalFund;

  const chip = (selected: boolean) =>
    cn("flex min-h-12 cursor-pointer items-center justify-center rounded-xl px-4 font-semibold ring-1 transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
      selected ? "bg-forest text-white ring-forest" : "bg-white text-forest ring-forest/25 hover:bg-mist");

  return (
    <Section id="donate" tone="mist" labelledBy="amount-title">
      <SectionHeading id="amount-title" title={d.amountTitle} description={d.amountText} />
      <div className="mt-12 grid gap-8 lg:grid-cols-5">
        <Card className="space-y-8 p-6 sm:p-8 lg:col-span-3">
          <fieldset>
            <legend className="mb-4 font-semibold text-forest">{d.amountLegend}</legend>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              {DONATION_PRESETS.map((n) => (
                <label key={n} className="relative">
                  <input type="radio" name={groupId} className="peer sr-only" checked={choice === n} onChange={() => setChoice(n)} />
                  <span className={chip(choice === n)}>{formatCurrency(n, language)}</span>
                </label>
              ))}
              <label className="relative">
                <input type="radio" name={groupId} className="peer sr-only" checked={choice === "custom"} onChange={() => setChoice("custom")} />
                <span className={chip(choice === "custom")}>{d.custom}</span>
              </label>
            </div>
            {choice === "custom" && (
              <div className="mt-4">
                <label htmlFor={customId} className="sr-only">{d.customPlaceholder}</label>
                <input
                  id={customId}
                  type="text"
                  inputMode="numeric"
                  autoComplete="off"
                  value={custom}
                  onChange={(e) => setCustom(e.target.value)}
                  placeholder={d.customPlaceholder}
                  aria-invalid={customInvalid}
                  aria-describedby={customInvalid ? `${customId}-error` : undefined}
                  className={inputClass}
                />
                {customInvalid && <p id={`${customId}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{d.errors.amountInvalid}</p>}
              </div>
            )}
          </fieldset>

          <div>
            <label htmlFor={purposeId} className="mb-2 block font-semibold text-forest">{d.purposeLabel}</label>
            <select id={purposeId} value={purpose} onChange={(e) => setPurpose(e.target.value)} className={inputClass}>
              <option value="general">{d.generalFund}</option>
              {activities.map((a) => <option key={a.id} value={a.slug}>{a.title[language]}</option>)}
            </select>
          </div>
        </Card>

        <aside aria-live="polite" className="rounded-2xl bg-forest p-6 text-white shadow-soft sm:p-8 lg:col-span-2">
          <h3 className="text-h3">{d.summary.title}</h3>
          {amount ? (
            <>
              <dl className="mt-6 space-y-4">
                <div><dt className="text-sm text-white/75">{d.summary.amount}</dt><dd className="font-display text-4xl font-bold text-gold">{formatCurrency(amount, language)}</dd></div>
                <div><dt className="text-sm text-white/75">{d.summary.purpose}</dt><dd className="font-semibold">{purposeLabel}</dd></div>
              </dl>
              <p className="mt-6 text-white/85">{d.summary.next}</p>
              <Button variant="gold" className="mt-6 w-full" onClick={() => document.getElementById("methods")?.scrollIntoView()}>{d.summary.cta}</Button>
            </>
          ) : (
            <p className="mt-4 text-white/85">{d.summary.empty}</p>
          )}
        </aside>
      </div>
    </Section>
  );
}
