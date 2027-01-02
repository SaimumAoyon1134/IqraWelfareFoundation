import { Link } from "react-router-dom";
import { Facebook, Instagram, Mail, MapPin, Phone, Youtube } from "lucide-react";
import { Container, Logo } from "@/components/common";
import { ALL_PAGES, SITE, SOCIALS } from "@/data/site";
import { useLanguage } from "@/hooks/useLanguage";
import type { PageKey } from "@/types";

const ICONS = { facebook: Facebook, youtube: Youtube, instagram: Instagram } as const;
const QUICK: PageKey[] = ["home", "about", "body", "activities", "blog", "news", "contact"];
const IMPORTANT: PageKey[] = ["donate", "membership", "members", "notices", "photos", "videos"];

const pathOf = (key: PageKey) => ALL_PAGES.find((p) => p.key === key)?.path ?? "/";

function LinkList({ keys }: { keys: PageKey[] }) {
  const { t } = useLanguage();
  return (
    <ul className="space-y-1">
      {keys.map((k) => (
        <li key={k}>
          <Link to={pathOf(k)} className="inline-block py-1 text-white/80 underline decoration-transparent underline-offset-4 transition-colors hover:text-white hover:decoration-gold">{t.nav[k]}</Link>
        </li>
      ))}
    </ul>
  );
}

export function Footer() {
  const { t } = useLanguage();
  const socials = SOCIALS.filter((s) => s.url);
  const hasContact = SITE.email || SITE.phone || SITE.address;

  return (
    <footer className="bg-forest-dark text-white">
      <Container className="grid gap-x-10 gap-y-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_.9fr_.9fr_1.6fr] lg:py-20">
        <div className="space-y-5">
          <Logo tone="light" />
          <p className="max-w-xs text-white/80">{t.footer.about}</p>
          <p className="font-display text-2xl font-medium text-gold">{t.brand.tagline}</p>
        </div>

        <nav aria-label={t.footer.quickLinks}>
          <h2 className="mb-4 font-display text-lg font-semibold">{t.footer.quickLinks}</h2>
          <LinkList keys={QUICK} />
        </nav>

        <nav aria-label={t.footer.importantLinks}>
          <h2 className="mb-4 font-display text-lg font-semibold">{t.footer.importantLinks}</h2>
          <LinkList keys={IMPORTANT} />
        </nav>

        <div>
          <h2 className="mb-4 font-display text-lg font-semibold">{t.footer.contactUs}</h2>
          {hasContact ? (
            <ul className="space-y-3 text-white/80">
              {SITE.address && <li className="flex gap-3"><MapPin aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" />{SITE.address}</li>}
              {SITE.phone && <li className="flex gap-3"><Phone aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" /><a href={`tel:${SITE.phone}`} className="hover:text-white">{SITE.phone}</a></li>}
              {SITE.email && <li className="flex gap-3"><Mail aria-hidden className="mt-1 h-5 w-5 shrink-0 text-gold" /><a href={`mailto:${SITE.email}`} className="min-w-0 wrap-anywhere hover:text-white">{SITE.email}</a></li>}
            </ul>
          ) : (
            <p className="text-white/70">{t.footer.pending}</p>
          )}
          {socials.length > 0 && (
            <div className="mt-6">
              <p className="mb-3 text-sm font-semibold text-white/70">{t.footer.followUs}</p>
              <ul className="flex gap-3">
                {socials.map((s) => {
                  const Icon = ICONS[s.kind];
                  return (
                    <li key={s.kind}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.label} className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 transition-colors hover:bg-gold hover:text-forest-dark">
                        <Icon aria-hidden className="h-5 w-5" />
                      </a>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </Container>

      <div className="border-t border-white/12">
        <Container className="py-5 text-sm text-white/70">
          © {new Date().getFullYear()} {t.brand.name}. {t.footer.rights}
        </Container>
      </div>
    </footer>
  );
}
