import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { Lock } from "lucide-react";
import { Button, FormField, inputClass } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { ApiError, USE_MOCK } from "@/services/api";
import { donationService } from "@/services/donationService";

interface Values { donorName: string; donorEmail: string; donorPhone: string; showInPublicHistory: boolean }

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s-]{7,16}$/;

/**
 * Collects the donor's details and sends them to the payment provider's own page.
 * This form never confirms a payment: only the provider's confirmation to our server does.
 */
export function CheckoutForm({ amount, campaignId }: { amount: number; campaignId?: string | undefined }) {
  const { t } = useLanguage();
  const c = t.donatePage.checkout;
  const [message, setMessage] = useState<string | null>(null);
  const [redirecting, setRedirecting] = useState(false);
  // One key per attempt: a double click returns the same payment page instead of creating two payments.
  // A different amount or campaign, or a failed attempt, needs a new key.
  const [attempt, setAttempt] = useState(0);
  const idempotencyKey = useMemo(() => crypto.randomUUID(), [amount, campaignId, attempt]); // eslint-disable-line react-hooks/exhaustive-deps
  const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    mode: "onBlur",
    defaultValues: { donorName: "", donorEmail: "", donorPhone: "", showInPublicHistory: false },
  });

  const onSubmit = async (v: Values) => {
    setMessage(null);
    if (USE_MOCK) { setMessage(c.notConnected); return; }
    try {
      const { redirectUrl } = await donationService.checkout(
        { amount, ...(campaignId && { campaignId }), donorName: v.donorName.trim(), donorEmail: v.donorEmail.trim(), donorPhone: v.donorPhone.trim(), showInPublicHistory: v.showInPublicHistory },
        idempotencyKey,
      );
      setRedirecting(true);
      window.location.assign(redirectUrl);
    } catch (err) {
      setAttempt((a) => a + 1); // a failed attempt must not be replayed
      const status = err instanceof ApiError ? err.status : undefined;
      setMessage(status === 429 ? c.rateLimited : status === 502 || status === 503 ? c.unavailable : c.failed);
    }
  };

  const a11y = (id: keyof Values) => ({ id, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-error` : undefined });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="mt-6 space-y-5 rounded-2xl bg-white p-5 text-ink sm:p-6">
      <h4 className="font-display text-lg font-semibold text-forest">{c.title}</h4>
      <FormField id="donorName" label={c.name} error={errors.donorName?.message}>
        <input {...a11y("donorName")} type="text" autoComplete="name" className={inputClass} {...register("donorName", { required: c.errors.required, minLength: { value: 2, message: c.errors.name } })} />
      </FormField>
      <FormField id="donorEmail" label={c.email} error={errors.donorEmail?.message}>
        <input {...a11y("donorEmail")} type="email" autoComplete="email" className={inputClass} {...register("donorEmail", { required: c.errors.required, pattern: { value: EMAIL, message: c.errors.email } })} />
      </FormField>
      <FormField id="donorPhone" label={c.phone} error={errors.donorPhone?.message}>
        <input {...a11y("donorPhone")} type="tel" autoComplete="tel" className={inputClass} {...register("donorPhone", { required: c.errors.required, pattern: { value: PHONE, message: c.errors.phone } })} />
      </FormField>
      <label className="flex items-start gap-3 text-sm text-ink/80">
        <input type="checkbox" className="mt-0.5 h-5 w-5 shrink-0 accent-forest" {...register("showInPublicHistory")} />
        {c.publicHistory}
      </label>

      <Button type="submit" size="lg" className="w-full" disabled={isSubmitting || redirecting} leftIcon={<Lock aria-hidden className="h-5 w-5" />}>
        {isSubmitting || redirecting ? c.submitting : c.submit}
      </Button>
      <p className="text-center text-xs text-ink/70">{c.secureNote}</p>
      <div role="status" aria-live="polite">{message && <p className="rounded-xl bg-gold-soft p-3 text-sm font-medium text-ink">{message}</p>}</div>
    </form>
  );
}
