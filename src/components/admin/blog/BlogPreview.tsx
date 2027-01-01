import { useEffect, useState } from "react";
import { ArticleView } from "@/components/blog";
import { Modal } from "@/components/common";
import { parseTags } from "@/components/admin/content/forms";
import type { Language } from "@/types";
import type { BlogCategory } from "@/types/blog";
import { LanguageTabs } from "./LanguageTabs";
import { estimateMinutes, isComplete, isStarted, keyOf, LANGUAGE_NAME, type BlogForm } from "./blogForm";

interface Props { form: BlogForm; category: BlogCategory | undefined; date: string; open: boolean; startWith: Language; onClose: () => void }

/**
 * Shows what is in the form right now, saved or not, with the public page's own components. It never leaves this screen:
 * there is no preview address that could be shared or guessed, so a draft stays private.
 */
export function BlogPreview({ form, category, date, open, startWith, onClose }: Props) {
  const [lang, setLang] = useState<Language>(startWith);
  useEffect(() => { if (open) setLang(startWith); }, [open, startWith]);
  const value = (k: Parameters<typeof keyOf>[0]) => form[keyOf(k, lang)].trim();
  const other: Language = lang === "en" ? "bn" : "en";

  return (
    <Modal open={open} onClose={onClose} title="Preview" size="xl">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <LanguageTabs id="preview" value={lang} onChange={setLang} complete={{ en: isComplete(form, "en"), bn: isComplete(form, "bn") }} />
        <p className="text-sm text-ink/70">Includes changes you have not saved yet.</p>
      </div>
      <div id="preview-panel" role="tabpanel" aria-labelledby={`preview-tab-${lang}`} className="rounded-2xl bg-paper p-5 ring-1 ring-forest/10 sm:p-10">
        {isStarted(form, lang) ? (
          <ArticleView
            preview
            article={{
              language: lang, title: value("title") || "—", excerpt: value("excerpt"), content: value("content"),
              image: form.image ? { url: form.image.url, srcSet: null, width: form.image.width ?? null, height: form.image.height ?? null, alt: value("imageAlt") || value("title") } : null,
              category: category ? { name: category.name[lang] } : null,
              author: value("author") || form[keyOf("author", other)].trim() || null, date, updated: null,
              readingTime: estimateMinutes(value("content"), lang), tags: parseTags(value("tags")),
            }}
          />
        ) : (
          <p className="py-10 text-center text-ink/75">Nothing has been written in {LANGUAGE_NAME[lang]} yet.</p>
        )}
      </div>
    </Modal>
  );
}
