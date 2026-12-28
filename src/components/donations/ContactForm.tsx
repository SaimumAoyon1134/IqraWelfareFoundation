import { useState } from "react";
import { useForm } from "react-hook-form";
import { Send } from "lucide-react";
import { Button, FormField, inputClass } from "@/components/common";
import { submitContact } from "@/services/contactService";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";

interface Values { name: string; email: string; phone: string; subject: string; message: string; website: string }
type Status = "idle" | "sent" | "notConnected" | "failed";

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE = /^\+?[0-9\s-]{7,16}$/;

export function ContactForm() {
  const { t } = useLanguage();
  const c = t.contactPage;
  const [status, setStatus] = useState<Status>("idle");
  const { register, handleSubmit, reset, formState: { errors, isSubmitting } } = useForm<Values>({
    mode: "onBlur",
    defaultValues: { name: "", email: "", phone: "", subject: "", message: "", website: "" },
  });

  const onSubmit = async (v: Values) => {
    setStatus("idle");
    if (v.website) { reset(); setStatus("sent"); return; } // honeypot: bots fill the hidden field
    try {
      const { delivered } = await submitContact({ name: v.name.trim(), email: v.email.trim(), phone: v.phone.trim() || undefined, subject: v.subject.trim(), message: v.message.trim() });
      if (delivered) reset();
      setStatus(delivered ? "sent" : "notConnected");
    } catch {
      setStatus("failed");
    }
  };

  const a11y = (id: keyof Values) => ({ id, "aria-invalid": !!errors[id], "aria-describedby": errors[id] ? `${id}-error` : undefined });

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="name" label={c.name} error={errors.name?.message}>
          <input {...a11y("name")} type="text" autoComplete="name" className={inputClass}
            {...register("name", { required: c.errors.required, minLength: { value: 2, message: c.errors.nameShort } })} />
        </FormField>
        <FormField id="email" label={c.email} error={errors.email?.message}>
          <input {...a11y("email")} type="email" autoComplete="email" className={inputClass}
            {...register("email", { required: c.errors.required, pattern: { value: EMAIL, message: c.errors.email } })} />
        </FormField>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="phone" label={c.phone} optionalLabel={c.optional} error={errors.phone?.message}>
          <input {...a11y("phone")} type="tel" autoComplete="tel" className={inputClass}
            {...register("phone", { validate: (val) => !val.trim() || PHONE.test(val.trim()) || c.errors.phone })} />
        </FormField>
        <FormField id="subject" label={c.subject} error={errors.subject?.message}>
          <input {...a11y("subject")} type="text" className={inputClass}
            {...register("subject", { required: c.errors.required })} />
        </FormField>
      </div>
      <FormField id="message" label={c.message} error={errors.message?.message}>
        <textarea {...a11y("message")} rows={6} className={cn(inputClass, "resize-y")}
          {...register("message", { required: c.errors.required, minLength: { value: 10, message: c.errors.messageShort }, maxLength: { value: 2000, message: c.errors.messageLong } })} />
      </FormField>

      {/* Honeypot: hidden from people and assistive tech; bots tend to fill it. */}
      <div aria-hidden className="absolute -left-[9999px]">
        <label>Website<input type="text" tabIndex={-1} autoComplete="off" {...register("website")} /></label>
      </div>

      <Button type="submit" size="lg" disabled={isSubmitting} leftIcon={<Send aria-hidden className="h-5 w-5" />}>
        {isSubmitting ? c.sending : c.submit}
      </Button>

      <div role="status" aria-live="polite">
        {status !== "idle" && (
          <p className={cn("rounded-xl p-4 font-medium ring-1 ring-current/15", status === "sent" ? "bg-mist text-forest" : status === "notConnected" ? "bg-gold-soft text-ink" : "bg-red-50 text-red-800")}>
            {c.status[status]}
          </p>
        )}
      </div>
    </form>
  );
}
