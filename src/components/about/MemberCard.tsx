import { memo, useState } from "react";
import { Facebook, Linkedin, Mail, UserRound } from "lucide-react";
import { Card, LazyImage, Modal } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import type { Member } from "@/types/content";

const BIO_LIMIT = 300;

export const MemberCard = memo(function MemberCard({
  member,
  className,
  wide = false,
}: {
  member: Member;
  className?: string;
  /** Portrait beside the text on wider screens: used for the head of the foundation */
  wide?: boolean;
}) {
  const { t, language } = useLanguage();
  const [showBio, setShowBio] = useState(false);

  const role = t.org.roles[member.role];
  const name = member.name?.[language];
  const bio = member.bio?.[language] ?? t.org.bioTbd;
  const isLongBio = bio.length > BIO_LIMIT;

  const s = member.socials;

  const links = [
    s?.facebook && { href: s.facebook, label: "Facebook", Icon: Facebook },
    s?.linkedin && { href: s.linkedin, label: "LinkedIn", Icon: Linkedin },
    s?.email && { href: `mailto:${s.email}`, label: "Email", Icon: Mail },
  ].filter(Boolean) as {
    href: string;
    label: string;
    Icon: typeof Mail;
  }[];

  return (
    <>
      <Card className={cn("flex h-full flex-col", wide && "sm:grid sm:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]", className)}>
        {member.photo ? (
          <LazyImage
            src={member.photo}
            alt={name ?? role}
            aspect="aspect-[4/5]"
            imgClassName="object-top"
            sizes={wide ? "(min-width:640px) 350px, 100vw" : "(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"}
          />
        ) : (
          <div aria-hidden className="grid aspect-[4/5] place-items-center bg-mist">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-white text-forest/40">
              <UserRound className="h-12 w-12" />
            </span>
          </div>
        )}

        <div className={cn("flex flex-1 flex-col gap-3 p-5", wide && "sm:justify-center sm:p-8")}>
          <div>
            <h3 className={cn(wide ? "text-statement" : "text-h3", name ? "text-forest" : "text-forest/70")}>
              {name ?? t.org.nameTbd}
            </h3>
            <p className="mt-1 text-sm font-semibold text-gold-deep">{role}</p>
          </div>

          <p className={cn("whitespace-pre-line text-ink/75", !wide && "flex-1")}>
            {isLongBio
              ? `${bio.slice(0, BIO_LIMIT).trimEnd()}...`
              : bio}
          </p>

          {isLongBio && (
            <button
              type="button"
              onClick={() => setShowBio(true)}
              className="min-h-8 self-start text-sm font-semibold text-forest underline decoration-gold underline-offset-4 hover:decoration-forest"
            >
              {language === "bn" ? "আরও পড়ুন" : "Read More"}
            </button>
          )}

          {links.length > 0 && (
            <ul aria-label={t.org.social} className="flex gap-2 pt-1">
              {links.map(({ href, label, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    target={label === "Email" ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={`${label}: ${name ?? role}`}
                    className="grid h-10 w-10 place-items-center rounded-xl bg-forest/8 text-forest transition-colors hover:bg-forest hover:text-white"
                  >
                    <Icon aria-hidden className="h-4 w-4" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </Card>

      <Modal
        open={showBio}
        onClose={() => setShowBio(false)}
        title={name ?? role}
        size="md"
      >
        <div className="space-y-4">
          <p className="font-semibold text-gold-deep">{role}</p>

          <p className="whitespace-pre-line text-base leading-8 text-ink/80">
            {bio}
          </p>
        </div>
      </Modal>
    </>
  );
});
