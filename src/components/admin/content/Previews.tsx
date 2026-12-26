import { useState, type ReactNode } from "react";
import { Modal } from "@/components/common";
import { cn } from "@/utils/cn";
import { shortDate } from "@/utils/time";
import { paragraphsOf, type NewsForm, type NoticeForm } from "./forms";

const NEWS_LABEL = { NEWS: "News", ANNOUNCEMENT: "Announcement" } as const;
const NOTICE_LABEL = { OFFICIAL: "Official", EVENT: "Event", RECRUITMENT: "Recruitment", VOLUNTEER: "Volunteer", CAMPAIGN: "Campaign", IMPORTANT: "Important" } as const;

function Frame({ title, open, onClose, children }: { title: string; open: boolean; onClose: () => void; children: (lang: "en" | "bn") => ReactNode }) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  return (
    <Modal open={open} onClose={onClose} title={title} size="xl">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink/70">This is how it will read on the website. Nothing is saved or published by looking at it.</p>
          <div role="group" aria-label="Preview language" className="inline-flex rounded-xl bg-mist p-1 text-sm">
            {(["en", "bn"] as const).map((l) => (
              <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={cn("rounded-lg px-3 py-1.5 font-semibold", lang === l ? "bg-white text-forest shadow-soft" : "text-ink/70")}>{l === "en" ? "English" : "বাংলা"}</button>
            ))}
          </div>
        </div>
        <div lang={lang} className="max-h-[65vh] overflow-y-auto rounded-2xl bg-paper p-5 ring-1 ring-forest/10 sm:p-8">{children(lang)}</div>
      </div>
    </Modal>
  );
}

/** Bangla falls back to English when empty, exactly as the website does. */
const pick = (en: string, bn: string, lang: "en" | "bn") => (lang === "bn" && bn.trim() ? bn : en);

export function NewsPreview({ form, open, onClose }: { form: NewsForm; open: boolean; onClose: () => void }) {
  return (
    <Frame title="Preview: news" open={open} onClose={onClose}>
      {(lang) => (
        <article className="mx-auto max-w-2xl">
          <p className="text-sm font-semibold uppercase tracking-wide text-gold">{NEWS_LABEL[form.category]}{form.author ? ` · ${form.author}` : ""}</p>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest">{pick(form.titleEn, form.titleBn, lang) || "(No title yet)"}</h1>
          <p className="mt-3 text-lg text-ink/80">{pick(form.excerptEn, form.excerptBn, lang)}</p>
          {form.image && <img src={form.image.url} alt="" className="mt-6 w-full rounded-2xl object-cover" />}
          <div className="mt-6 space-y-4 text-lg leading-relaxed text-ink/90">
            {paragraphsOf(pick(form.contentEn, form.contentBn, lang)).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          {form.tags.trim() && <p className="mt-6 text-sm text-ink/60">Tags: {form.tags}</p>}
        </article>
      )}
    </Frame>
  );
}

export function NoticePreview({ form, open, onClose }: { form: NoticeForm; open: boolean; onClose: () => void }) {
  return (
    <Frame title="Preview: notice" open={open} onClose={onClose}>
      {(lang) => (
        <article className="mx-auto max-w-2xl">
          <p className="flex flex-wrap items-center gap-2 text-sm font-semibold uppercase tracking-wide text-gold">
            {form.category ? NOTICE_LABEL[form.category] : "No category yet"}
            {form.pinned && <span className="rounded-full bg-gold px-2 py-0.5 text-xs text-ink">Pinned</span>}
          </p>
          <h1 className="mt-2 font-display text-3xl font-bold text-forest">{pick(form.titleEn, form.titleBn, lang) || "(No title yet)"}</h1>
          <div className="mt-5 space-y-4 text-lg leading-relaxed text-ink/90">
            {paragraphsOf(pick(form.descriptionEn, form.descriptionBn, lang)).map((p, i) => <p key={i} className="whitespace-pre-line">{p}</p>)}
          </div>
          <dl className="mt-6 grid gap-3 text-sm sm:grid-cols-2">
            {form.deadline && <div className="rounded-xl bg-white p-3 ring-1 ring-forest/10"><dt className="text-ink/60">Deadline</dt><dd className="font-semibold text-forest">{shortDate(`${form.deadline}T12:00:00+06:00`)}</dd></div>}
            {form.expiryDate && <div className="rounded-xl bg-white p-3 ring-1 ring-forest/10"><dt className="text-ink/60">Visible until</dt><dd className="font-semibold text-forest">{shortDate(`${form.expiryDate}T12:00:00+06:00`)}</dd></div>}
          </dl>
          {form.attachment && <p className="mt-6"><a href={form.attachment.url} target="_blank" rel="noopener noreferrer" className="font-semibold text-forest underline underline-offset-4">Download the attached PDF</a></p>}
        </article>
      )}
    </Frame>
  );
}
