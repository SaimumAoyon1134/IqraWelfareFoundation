import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { SITE, SOCIALS } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";

const ICONS = { facebook: Facebook, youtube: Youtube, instagram: Instagram } as const;

/** Verified organization details. Anything not configured in src/data/site.ts is simply not shown. */
export function ContactDetails() {
  const { t } = useLanguage();
  const c = t.contactPage;
  const has = SITE.address || SITE.phone || SITE.email;
  const socials = SOCIALS.filter((s) => s.url);
  return (
    <div className="space-y-6">
      {has ? (
        <ul className="space-y-4">
          {SITE.address && <li className="flex gap-3"><MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0 text-forest" /><div><p className="text-sm text-ink/60">{c.addressLabel}</p><p>{SITE.address}</p></div></li>}
          {SITE.phone && <li className="flex gap-3"><Phone aria-hidden className="mt-1 h-5 w-5 shrink-0 text-forest" /><div><p className="text-sm text-ink/60">{c.phoneLabel}</p><a href={`tel:${SITE.phone}`} className="hover:underline">{SITE.phone}</a></div></li>}
          {SITE.email && <li className="flex gap-3"><Mail aria-hidden className="mt-1 h-5 w-5 shrink-0 text-forest" /><div><p className="text-sm text-ink/60">{c.emailLabel}</p><a href={`mailto:${SITE.email}`} className="break-all hover:underline">{SITE.email}</a></div></li>}
        </ul>
      ) : (
        <p className="text-ink/70">{t.footer.pending}</p>
      )}
      {socials.length > 0 && (
        <div>
          <p className="mb-3 text-sm font-semibold text-ink/70">{c.followTitle}</p>
          <ul className="flex gap-3">
            {socials.map((s) => {
              const Icon = ICONS[s.kind];
              return (
                <li key={s.kind}>
                  <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-full bg-forest/8 text-forest transition hover:bg-forest hover:text-white">
                    <Icon aria-hidden className="h-5 w-5" />
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );
}
