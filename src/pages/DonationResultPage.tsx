import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { CheckCircle2, Clock, SearchX, XCircle, type LucideIcon } from "lucide-react";
import { Button, Card, PageHero, Section } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { useLanguage } from "@/hooks/useLanguage";
import { ApiError } from "@/services/api";
import { donationService } from "@/services/donationService";
import { formatCurrency } from "@/utils/format";
import type { DonationStatus } from "@/types/api";

type View = { kind: "loading" } | { kind: "found"; data: DonationStatus } | { kind: "notFound" } | { kind: "error" };

const POLL_EVERY_MS = 3000;
const POLL_TRIES = 10;

/**
 * Where the payment provider sends the donor back to. The address's own "status" is only a hint: the truth is asked
 * from our server, which got it from the payment provider. A payment that is still processing is re-checked for ~30 s.
 */
export default function DonationResultPage() {
  const { t, language } = useLanguage();
  const r = t.donatePage.result;
  const ref = useSearchParams()[0].get("ref");
  const [view, setView] = useState<View>({ kind: "loading" });

  useEffect(() => {
    if (!ref) { setView({ kind: "notFound" }); return; }
    let cancelled = false;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const check = async () => {
      try {
        const data = await donationService.getStatus(ref);
        if (cancelled) return;
        setView({ kind: "found", data });
        if (data.status === "PENDING" && tries++ < POLL_TRIES) timer = setTimeout(() => void check(), POLL_EVERY_MS);
      } catch (err) {
        if (!cancelled) setView(err instanceof ApiError && err.status === 404 ? { kind: "notFound" } : { kind: "error" });
      }
    };
    void check();
    return () => { cancelled = true; if (timer) clearTimeout(timer); };
  }, [ref]);

  let Icon: LucideIcon = Clock;
  let text: string = r.checking;
  let tone = "text-forest";
  if (view.kind === "found") {
    const s = view.data.status;
    if (s === "VERIFIED") { Icon = CheckCircle2; text = r.verified; tone = "text-emerald"; }
    else if (s === "PENDING") { Icon = Clock; text = r.pending; }
    else { Icon = XCircle; text = r.failed; tone = "text-red-700"; }
  } else if (view.kind === "notFound") { Icon = SearchX; text = r.notFound; }
  else if (view.kind === "error") { Icon = XCircle; text = r.error; tone = "text-red-700"; }

  const data = view.kind === "found" ? view.data : null;
  return (
    <>
      <Seo title={r.title} noIndex path="/donations/result" />
      <PageHero title={r.title} />
      <Section tone="white">
        <Card className="mx-auto max-w-xl p-6 text-center sm:p-10">
          <Icon aria-hidden className={`mx-auto h-14 w-14 ${tone}`} />
          <p role="status" aria-live="polite" className="text-lead mt-5 text-ink/90">{text}</p>
          {data && (
            <dl className="mx-auto mt-6 max-w-sm space-y-3 text-left">
              <div><dt className="text-sm text-ink/70">{r.reference}</dt><dd className="break-all font-mono font-semibold text-forest">{data.transactionId}</dd></div>
              <div><dt className="text-sm text-ink/70">{r.amount}</dt><dd className="font-semibold text-forest">{formatCurrency(data.amount, language)}</dd></div>
              {data.campaign && <div><dt className="text-sm text-ink/70">{r.campaign}</dt><dd className="font-semibold text-forest">{data.campaign.title[language]}</dd></div>}
            </dl>
          )}
          {data?.status === "PENDING" && <p className="mt-6 text-sm text-ink/65">{r.stillPending}</p>}
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            {(view.kind === "notFound" || data?.status === "FAILED") && <Button to="/donations">{r.tryAgain}</Button>}
            <Button to="/" variant="outline">{t.common.backHome}</Button>
          </div>
        </Card>
      </Section>
    </>
  );
}
