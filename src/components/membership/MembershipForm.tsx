import { useEffect, useRef, useState, type ReactNode } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { Clock, Send } from "lucide-react";
import { Button, FormField, inputClass } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { ApiError } from "@/services/api";
import { membershipService } from "@/services/membershipService";
import { cn } from "@/utils/cn";
import { isEmail, isMobile, isName, isNid, isTransactionId } from "./applicationRules";

interface Values {
  fullName: string; mobileNumber: string; email: string; nidNumber: string; transactionId: string;
  paymentConfirmed: boolean; termsAccepted: boolean; publicListingConsent: boolean; website: string;
}
const EMPTY: Values = { fullName: "", mobileNumber: "", email: "", nidNumber: "", transactionId: "", paymentConfirmed: false, termsAccepted: false, publicListingConsent: false, website: "" };
const FIELDS = ["fullName", "mobileNumber", "email", "nidNumber", "transactionId"] as const;

export function MembershipForm() {
  const { t } = useLanguage();
  const f = t.membership.form;
  const [failure, setFailure] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const doneRef = useRef<HTMLDivElement>(null);
  const sending = useRef(false);
  const { register, handleSubmit, setError, formState: { errors, isSubmitting } } = useForm<Values>({ mode: "onBlur", defaultValues: EMPTY });

  useEffect(() => { if (done) doneRef.current?.focus(); }, [done]);

  const onSubmit = async (v: Values) => {
    if (sending.current) return; // a second press before the button is disabled
    sending.current = true;
    setFailure(null);
    try {
      if (!v.website) { // honeypot: bots fill the hidden field
        await membershipService.apply({
          fullName: v.fullName.trim(), mobileNumber: v.mobileNumber.trim(), email: v.email.trim(), transactionId: v.transactionId.trim(),
          ...(v.nidNumber.trim() && { nidNumber: v.nidNumber.trim() }),
          paymentConfirmed: true, termsAccepted: true, publicListingConsent: v.publicListingConsent,
        });
      }
      setDone(true);
    } catch (err) {
      const e = err instanceof ApiError ? err : null;
      if (e?.code === "TRANSACTION_USED") setError("transactionId", { message: f.errors.used }, { shouldFocus: true });
      else if (e?.status === 422) {
        // Our own wording in the visitor's language, never the server's text
        const bad = FIELDS.filter((name) => e.errors.some((x) => x.field === name));
        bad.forEach((name, i) => setError(name, { message: f.errors[name] }, { shouldFocus: i === 0 }));
        setFailure(f.errors.check);
      } else setFailure(e?.status === 429 ? f.errors.tooMany : e?.code === "NETWORK" ? f.errors.network : f.errors.failed);
    } finally {
      sending.current = false;
    }
  };

  if (done) {
    return (
      <div ref={doneRef} tabIndex={-1} role="status" className="rounded-2xl bg-mist p-6 outline-none ring-1 ring-forest/15 sm:p-8">
        <h3 className="text-h3 text-forest">{f.successTitle}</h3>
        <p className="mt-3 text-ink/85">{f.success}</p>
        <p className="mt-5 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="font-semibold text-forest">{f.statusLabel}</span>
          <span className="inline-flex items-center gap-2 rounded-lg bg-gold-soft px-3 py-1 font-semibold text-gold-deep ring-1 ring-inset ring-gold/40"><Clock aria-hidden className="h-4 w-4" />{f.pending}</span>
        </p>
      </div>
    );
  }

  const a11y = (id: keyof Values, hint = false) => ({ id, "aria-invalid": !!errors[id], "aria-describedby": [errors[id] && `${id}-error`, hint && `${id}-hint`].filter(Boolean).join(" ") || undefined });
  const hint = (id: keyof Values, text: string) => <p id={`${id}-hint`} className="mt-2 text-sm text-ink/70">{text}</p>;
  const consent = (id: "paymentConfirmed" | "termsAccepted" | "publicListingConsent", label: ReactNode, required?: string) => (
    <div>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" {...a11y(id)} className="mt-1 h-5 w-5 shrink-0 accent-forest" {...register(id, required ? { validate: (v) => v || required } : {})} />
        <span>{label}</span>
      </label>
      {errors[id] && <p id={`${id}-error`} role="alert" className="ml-8 mt-1 text-sm font-medium text-red-700">{errors[id]?.message}</p>}
    </div>
  );
  const rule = (ok: (v: string) => boolean, message: string) => ({ required: f.errors.required, validate: (v: string) => ok(v) || message });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="relative space-y-5">
      <FormField id="fullName" label={f.fullName} error={errors.fullName?.message}>
        <input {...a11y("fullName", true)} type="text" autoComplete="name" maxLength={100} className={inputClass} {...register("fullName", rule(isName, f.errors.fullName))} />
        {hint("fullName", f.fullNameHint)}
      </FormField>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="mobileNumber" label={f.mobileNumber} error={errors.mobileNumber?.message}>
          <input {...a11y("mobileNumber")} type="tel" autoComplete="tel" placeholder="01XXXXXXXXX" maxLength={30} className={inputClass} {...register("mobileNumber", rule(isMobile, f.errors.mobileNumber))} />
        </FormField>
        <FormField id="email" label={f.email} error={errors.email?.message}>
          <input {...a11y("email")} type="email" autoComplete="email" maxLength={254} className={inputClass} {...register("email", rule(isEmail, f.errors.email))} />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="transactionId" label={f.transactionId} error={errors.transactionId?.message}>
          <input {...a11y("transactionId", true)} type="text" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={40} className={cn(inputClass, "uppercase")} {...register("transactionId", rule(isTransactionId, f.errors.transactionId))} />
          {hint("transactionId", f.transactionIdHint)}
        </FormField>
        <FormField id="nidNumber" label={f.nidNumber} optionalLabel={f.optional} error={errors.nidNumber?.message}>
          <input {...a11y("nidNumber", true)} type="text" inputMode="numeric" autoComplete="off" maxLength={40} className={inputClass} {...register("nidNumber", { validate: (v) => !v.trim() || isNid(v) || f.errors.nidNumber })} />
          {hint("nidNumber", f.nidNumberHint)}
        </FormField>
      </div>

      <fieldset className="space-y-4 rounded-2xl bg-mist p-5">
        <legend className="sr-only">{f.consents}</legend>
        {consent("paymentConfirmed", f.paymentConfirmed, f.errors.consent)}
        {consent("termsAccepted", <>{f.terms} <Link to="/membership/terms" target="_blank" rel="noopener" className="font-semibold text-forest underline decoration-gold underline-offset-4">{f.termsLink}</Link></>, f.errors.consent)}
        <div className="border-t border-forest/15 pt-4">{consent("publicListingConsent", <>{f.listing} <span className="text-ink/70">{f.optional}</span></>)}</div>
      </fieldset>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} leftIcon={<Send aria-hidden className="h-5 w-5" />}>{isSubmitting ? f.sending : f.submit}</Button>
      <div role="status" aria-live="polite">{failure && <p className="rounded-xl bg-red-50 p-4 font-medium text-red-800 ring-1 ring-current/15">{failure}</p>}</div>
    </form>
  );
}
