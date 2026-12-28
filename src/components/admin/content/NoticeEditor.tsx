import { useMemo, useState } from "react";
import { inputClass } from "@/components/common";
import type { AdminNotice } from "@/types/admin";
import { NOTICE_CATEGORIES } from "@/types/admin";
import { shortDate } from "@/utils/time";
import { EditorFrame } from "./EditorFrame";
import { AdminField, describedBy, LocalizedField, PdfUploadField } from "./fields";
import { emptyNoticeForm, NOTICE_FIELDS, noticeFromRecord, noticeToPayload, noticeWarnings, validateNotice } from "./forms";
import { NoticePreview } from "./Previews";
import { useContentEditor } from "./useContentEditor";

const CATEGORY_LABEL: Record<(typeof NOTICE_CATEGORIES)[number], string> = { OFFICIAL: "Official", EVENT: "Event", RECRUITMENT: "Recruitment", VOLUNTEER: "Volunteer", CAMPAIGN: "Campaign", IMPORTANT: "Important" };

/** The notice form. `record` is null when writing a new notice. */
export function NoticeEditor({ record }: { record: AdminNotice | null }) {
  const initialForm = useMemo(() => (record ? noticeFromRecord(record) : emptyNoticeForm()), [record]);
  const ed = useContentEditor<ReturnType<typeof emptyNoticeForm>, AdminNotice>({
    resource: "notices", adminPath: "/admin/notices", singular: "notice", initialForm, record,
    fromRecord: noticeFromRecord, validate: (f) => validateNotice(f), toPayload: noticeToPayload, knownFields: NOTICE_FIELDS,
  });
  const [preview, setPreview] = useState(false);
  const { form, set, errors } = ed;
  const saved = ed.record;
  const warnings = noticeWarnings(form);

  return (
    <EditorFrame
      heading={saved ? saved.title.en : "New notice"} listPath="/admin/notices" listLabel="all notices" singular="notice" perms={{ publish: "notices:publish", delete: "notices:delete" }}
      status={saved?.status ?? null} updatedAt={saved?.updatedAt} publishedAt={saved?.publishedAt} publicUrl={saved?.status === "PUBLISHED" ? "/notices" : null}
      busy={ed.busy} dirty={ed.dirty} general={ed.general} onSave={() => void ed.save()} onPublish={() => void ed.publish()} onChange={(a) => void ed.change(a)} onDelete={() => void ed.remove()} onPreview={() => setPreview(true)}
    >
      <form onSubmit={(e) => { e.preventDefault(); void ed.save(); }} noValidate className="space-y-8 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8">
        <LocalizedField id="notice-title" label="Title" required maxLength={200} en={form.titleEn} bn={form.titleBn} errorEn={errors.titleEn} errorBn={errors.titleBn}
          onChange={(v) => { set("titleEn", v.en); set("titleBn", v.bn); }} />
        <LocalizedField id="notice-description" label="Details" required multiline rows={8} maxLength={5000} hint="Plain text. Leave an empty line between paragraphs."
          en={form.descriptionEn} bn={form.descriptionBn} errorEn={errors.descriptionEn} errorBn={errors.descriptionBn} onChange={(v) => { set("descriptionEn", v.en); set("descriptionBn", v.bn); }} />

        <div className="grid gap-6 sm:grid-cols-2">
          <AdminField id="notice-category" label="Category" required error={errors.category}>
            <select id="notice-category" value={form.category} onChange={(e) => set("category", e.target.value as typeof form.category)} className={inputClass} aria-invalid={!!errors.category} aria-describedby={describedBy("notice-category", false, !!errors.category)}>
              <option value="">Choose a category</option>
              {NOTICE_CATEGORIES.map((c) => <option key={c} value={c}>{CATEGORY_LABEL[c]}</option>)}
            </select>
          </AdminField>
          <div className="flex items-end">
            <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-mist/60 p-4">
              <input type="checkbox" checked={form.pinned} onChange={(e) => set("pinned", e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
              <span><span className="block font-semibold text-forest">Pin to the top</span><span className="block text-sm text-ink/70">Pinned notices are listed first on the website.</span></span>
            </label>
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-2">
          <AdminField id="notice-deadline" label="Deadline" hint="For example the last day to apply. It is shown with the notice." error={errors.deadline}>
            <input id="notice-deadline" type="date" value={form.deadline} onChange={(e) => set("deadline", e.target.value)} className={inputClass} aria-invalid={!!errors.deadline} aria-describedby={describedBy("notice-deadline", true, !!errors.deadline)} />
          </AdminField>
          <AdminField id="notice-expiry" label="Visible until" hint="After the end of this day the notice is no longer shown on the website." error={errors.expiryDate}>
            <input id="notice-expiry" type="date" value={form.expiryDate} onChange={(e) => set("expiryDate", e.target.value)} className={inputClass} aria-invalid={!!errors.expiryDate} aria-describedby={describedBy("notice-expiry", true, !!errors.expiryDate)} />
          </AdminField>
        </div>
        {warnings.length > 0 && (
          <ul role="status" className="rounded-xl bg-gold-soft p-4 text-ink">{warnings.map((w) => <li key={w}>{w}</li>)}</ul>
        )}
        <p className="-mt-4 text-sm text-ink/70">
          {saved?.publishedAt ? `Published on ${shortDate(saved.publishedAt)}.` : "The publication date is set automatically at the moment you press Publish now."} Notices cannot be scheduled for a later date.
        </p>

        <PdfUploadField id="notice-attachment" label="PDF attachment" value={form.attachment} onChange={(v) => set("attachment", v)} error={errors.attachment} />
      </form>
      <NoticePreview form={form} open={preview} onClose={() => setPreview(false)} />
    </EditorFrame>
  );
}
