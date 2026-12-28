import { useMemo, useState } from "react";
import { AdminField, describedBy, ImageUploadField, LocalizedField } from "./fields";
import { inputClass } from "@/components/common";
import { useAuth } from "@/hooks/useAuth";
import type { AdminNews } from "@/types/admin";
import { NEWS_CATEGORIES } from "@/types/admin";
import { EditorFrame } from "./EditorFrame";
import { emptyNewsForm, NEWS_ALIASES, NEWS_FIELDS, newsFromRecord, newsToPayload, validateNews } from "./forms";
import { NewsPreview } from "./Previews";
import { useContentEditor } from "./useContentEditor";

const CATEGORY_LABEL: Record<(typeof NEWS_CATEGORIES)[number], string> = { NEWS: "News", ANNOUNCEMENT: "Announcement" };

/** The news form. `record` is null when writing a new article. */
export function NewsEditor({ record }: { record: AdminNews | null }) {
  const { profile } = useAuth();
  const initialForm = useMemo(() => (record ? newsFromRecord(record) : emptyNewsForm(profile?.name ?? "")), [record, profile?.name]);
  const ed = useContentEditor<ReturnType<typeof emptyNewsForm>, AdminNews>({
    resource: "news", adminPath: "/admin/news", singular: "news item", initialForm, record,
    fromRecord: newsFromRecord, validate: validateNews, toPayload: newsToPayload, knownFields: NEWS_FIELDS, aliases: NEWS_ALIASES,
  });
  const [preview, setPreview] = useState(false);
  const { form, set, errors } = ed;
  const saved = ed.record;

  return (
    <EditorFrame
      heading={saved ? saved.title.en : "New news item"} listPath="/admin/news" listLabel="all news" singular="news item" perms={{ publish: "news:publish", delete: "news:delete" }}
      status={saved?.status ?? null} updatedAt={saved?.updatedAt} publishedAt={saved?.publishedAt} publicUrl={saved?.status === "PUBLISHED" ? `/news/${saved.slug}` : null}
      busy={ed.busy} dirty={ed.dirty} general={ed.general} onSave={() => void ed.save()} onPublish={() => void ed.publish()} onChange={(a) => void ed.change(a)} onDelete={() => void ed.remove()} onPreview={() => setPreview(true)}
    >
      <form onSubmit={(e) => { e.preventDefault(); void ed.save(); }} noValidate className="space-y-8 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8">
        <LocalizedField id="news-title" label="Title" required maxLength={200} en={form.titleEn} bn={form.titleBn} errorEn={errors.titleEn} errorBn={errors.titleBn}
          onChange={(v) => { set("titleEn", v.en); set("titleBn", v.bn); }} />
        <LocalizedField id="news-excerpt" label="Short summary" required multiline rows={3} maxLength={300} hint="One or two sentences. It appears in lists and when the article is shared."
          en={form.excerptEn} bn={form.excerptBn} errorEn={errors.excerptEn} errorBn={errors.excerptBn} onChange={(v) => { set("excerptEn", v.en); set("excerptBn", v.bn); }} />
        <LocalizedField id="news-content" label="Article" required multiline rows={14} maxLength={20000} hint="Plain text. Leave an empty line between paragraphs."
          en={form.contentEn} bn={form.contentBn} errorEn={errors.contentEn} errorBn={errors.contentBn} onChange={(v) => { set("contentEn", v.en); set("contentBn", v.bn); }} />

        <ImageUploadField id="news-image" label="Featured picture" value={form.image} onChange={(v) => set("image", v)} error={errors.image} />

        <div className="grid gap-6 sm:grid-cols-2">
          <AdminField id="news-category" label="Category" required error={errors.category}>
            <select id="news-category" value={form.category} onChange={(e) => set("category", e.target.value as typeof form.category)} className={inputClass}>
              {NEWS_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </AdminField>
          <AdminField id="news-author" label="Author" hint={saved ? "Change the name to credit someone else." : "Defaults to your name."} error={errors.author}>
            <input id="news-author" value={form.author} onChange={(e) => set("author", e.target.value)} maxLength={100} className={inputClass} aria-invalid={!!errors.author} aria-describedby={describedBy("news-author", true, !!errors.author)} />
          </AdminField>
        </div>

        <AdminField id="news-tags" label="Tags" hint="Separate with commas, up to 10. Example: relief, winter, বন্যা ত্রাণ" error={errors.tags}>
          <input id="news-tags" value={form.tags} onChange={(e) => set("tags", e.target.value)} className={inputClass} aria-invalid={!!errors.tags} aria-describedby={describedBy("news-tags", true, !!errors.tags)} />
        </AdminField>

        {saved ? (
          <div>
            <p className="font-semibold text-forest">Web address</p>
            <p className="mt-1 break-all text-sm text-ink/70">/news/{saved.slug} <span className="text-ink/50">(fixed once created, so existing links keep working)</span></p>
          </div>
        ) : (
          <AdminField id="news-slug" label="Web address" hint="Leave empty to create it from the English title. Lowercase letters, numbers and hyphens only." error={errors.slug}>
            <input id="news-slug" value={form.slug} onChange={(e) => set("slug", e.target.value)} maxLength={120} className={inputClass} placeholder="winter-relief-drive-2026" aria-invalid={!!errors.slug} aria-describedby={describedBy("news-slug", true, !!errors.slug)} />
          </AdminField>
        )}
      </form>
      <NewsPreview form={form} open={preview} onClose={() => setPreview(false)} />
    </EditorFrame>
  );
}
