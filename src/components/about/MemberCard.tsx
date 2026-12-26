import { memo, useState } from "react";
import { Facebook, Linkedin, Mail, UserRound } from "lucide-react";
import { Badge, Card, LazyImage, Modal } from "@/components/common";
import { useLanguage } from "@/hooks/useLanguage";
import { cn } from "@/utils/cn";
import type { Member } from "@/types/content";

const BIO_LIMIT = 300;

export const MemberCard = memo(function MemberCard({
  member,
  className,
}: {
  member: Member;
  className?: string;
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
      <Card interactive className={cn("flex h-full flex-col", className)}>
        {member.photo ? (
          <LazyImage
            src={member.photo}
            alt={name ?? role}
            aspect="aspect-square"
            sizes="(min-width:1024px) 25vw, 50vw"
          />
        ) : (
          <div aria-hidden className="grid aspect-square place-items-center bg-mist">
            <span className="grid h-24 w-24 place-items-center rounded-full bg-white text-forest/40 shadow-soft">
              <UserRound className="h-12 w-12" />
            </span>
          </div>
        )}

        <div className="flex flex-1 flex-col gap-3 p-5">
          <Badge tone="gold" className="self-start">
            {role}
          </Badge>

          <h3 className={cn("text-h3", name ? "text-forest" : "text-forest/60")}>
            {name ?? t.org.nameTbd}
          </h3>

          <p className="flex-1 text-ink/70">
            {isLongBio
              ? `${bio.slice(0, BIO_LIMIT).trimEnd()}...`
              : bio}
          </p>

          {isLongBio && (
            <button
              type="button"
              onClick={() => setShowBio(true)}
              className="self-start text-sm font-semibold text-forest underline underline-offset-4 hover:text-gold"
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
                    className="grid h-9 w-9 place-items-center rounded-full bg-forest/8 text-forest hover:bg-forest hover:text-white"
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
          <Badge tone="gold">{role}</Badge>

          <p className="whitespace-pre-line text-base leading-8 text-ink/80">
            {bio}
          </p>
        </div>
      </Modal>
    </>
  );
});