import { useEffect, useState } from "react";
import { Check, Facebook, Link2, Linkedin, MessageCircle, Twitter } from "lucide-react";
import { useLanguage } from "@/hooks/useLanguage";

const ICON = "grid h-11 w-11 place-items-center rounded-xl bg-white text-forest ring-1 ring-forest/15 transition-colors hover:bg-forest hover:text-white";

/** Plain links to each network's share page: no third-party scripts, so nothing tracks visitors who do not share. */
export function ShareBar({ url, title }: { url: string; title: string }) {
  const { t } = useLanguage();
  const [copied, setCopied] = useState<"yes" | "failed" | null>(null);
  useEffect(() => {
    if (!copied) return;
    const timer = window.setTimeout(() => setCopied(null), 2500);
    return () => window.clearTimeout(timer);
  }, [copied]);

  const [u, text] = [encodeURIComponent(url), encodeURIComponent(title)];
  const networks = [
    { name: "Facebook", icon: Facebook, href: `https://www.facebook.com/sharer/sharer.php?u=${u}` },
    { name: "WhatsApp", icon: MessageCircle, href: `https://wa.me/?text=${text}%20${u}` },
    { name: "X", icon: Twitter, href: `https://twitter.com/intent/tweet?url=${u}&text=${text}` },
    { name: "LinkedIn", icon: Linkedin, href: `https://www.linkedin.com/sharing/share-offsite/?url=${u}` },
  ];
  const copy = () => {
    // Undefined on pages that are not served over https
    if (!navigator.clipboard) { setCopied("failed"); return; }
    navigator.clipboard.writeText(url).then(() => setCopied("yes"), () => setCopied("failed"));
  };
  return (
    <div role="group" aria-label={t.blog.share} className="flex flex-wrap items-center gap-2">
      <span aria-hidden className="mr-1 font-semibold text-forest">{t.blog.share}</span>
      {networks.map(({ name, icon: Icon, href }) => (
        <a key={name} href={href} target="_blank" rel="noopener noreferrer" aria-label={t.blog.shareOn.replace("{network}", name)} title={name} className={ICON}><Icon aria-hidden className="h-5 w-5" /></a>
      ))}
      <button type="button" onClick={copy} aria-label={t.blog.copyLink} title={t.blog.copyLink} className={ICON}>
        {copied === "yes" ? <Check aria-hidden className="h-5 w-5" /> : <Link2 aria-hidden className="h-5 w-5" />}
      </button>
      <span role="status" className="text-sm font-semibold text-forest">{copied === "yes" ? t.blog.copied : copied === "failed" ? t.blog.copyFailed : ""}</span>
    </div>
  );
}
