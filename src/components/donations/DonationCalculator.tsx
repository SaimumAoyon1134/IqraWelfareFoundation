import { useId, useState } from "react";
import { Card, Section, SectionHeading, inputClass } from "@/components/common";
import { CheckoutForm } from "./CheckoutForm";
import { useDonation } from "@/context/DonationContext";
import { DONATION_PRESETS, MAX_DONATION, MIN_DONATION } from "@/data/donation";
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

interface Props {
  /** Selected campaign id, or "" for the general fund */
  campaignId: string;
  onCampaignChange: (id: string) => void;
}

/** Amount and purpose, then the donor's details. The payment itself happens on the payment provider's page. */
export function DonationCalculator({ campaignId, onCampaignChange }: Props) {
  const { t, language } = useLanguage();
  const d = t.donatePage;
  const { campaigns } = useDonation();
  const [choice, setChoice] = useState<Choice>(null);
  const [custom, setCustom] = useState("");
  const groupId = useId();
  const customId = useId();
  const purposeId = useId();

  const amount = choice === "custom" ? parseAmount(custom) : choice;
  const customInvalid = choice === "custom" && custom.trim() !== "" && amount === null;
  const campaign = campaigns.find((c) => c.id === campaignId);
  const purposeLabel = campaign ? campaign.title[language] : d.generalFund;

  const chip = (selected: boolean) =>
    cn("flex min-h-14 cursor-pointer items-center justify-center rounded-xl px-4 text-lg font-semibold tabular-nums ring-1 transition-colors peer-focus-visible:outline peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-gold",
      selected ? "bg-forest text-white ring-forest" : "bg-white text-forest ring-forest/45 hover:bg-mist hover:ring-forest");

  return (
    <Section id="donate" tone="mist" className="scroll-mt-20 border-t border-forest/12" labelledBy="amount-title">
      <SectionHeading id="amount-title" title={d.amountTitle} description={d.amountText} />
      <div className="mt-10 grid items-start gap-6 lg:mt-14 lg:grid-cols-5 lg:gap-8">
        <Card className="space-y-8 p-5 sm:p-8 lg:sticky lg:top-28 lg:col-span-3">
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
            <select id={purposeId} value={campaignId} onChange={(e) => onCampaignChange(e.target.value)} className={inputClass}>
              <option value="">{d.generalFund}</option>
              {campaigns.map((c) => <option key={c.id} value={c.id}>{c.title[language]}</option>)}
            </select>
          </div>
        </Card>

        <aside aria-live="polite" className="rounded-2xl bg-forest-dark p-6 text-white sm:p-8 lg:col-span-2">
          <h3 className="text-h3">{d.summary.title}</h3>
          {amount ? (
            <>
              <dl className="mt-6 space-y-4">
                <div><dt className="text-sm text-white/80">{d.summary.amount}</dt><dd className="font-display text-5xl font-medium tracking-tight text-gold">{formatCurrency(amount, language)}</dd></div>
                <div><dt className="text-sm text-white/80">{d.summary.purpose}</dt><dd className="font-semibold">{purposeLabel}</dd></div>
              </dl>
              <p className="mt-6 text-white/85">{d.summary.next}</p>
              <CheckoutForm amount={amount} campaignId={campaign?.id} />
            </>
          ) : (
            <p className="mt-4 text-white/85">{d.summary.empty}</p>
          )}
        </aside>
      </div>
    </Section>
  );
}
