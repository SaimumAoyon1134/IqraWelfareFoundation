import { useEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ImagePlus, X } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/adminContentService";
import { mediaService } from "@/services/mediaService";
import type { AdminRecord } from "@/types/admin";
import { AdminField, describedBy, LocalizedField } from "./fields";
import { checkImageFile, checkText, mapServerErrors, type FormErrors } from "./forms";
import { GALLERY_DEF } from "./resourceDefs";
import { optionsOf } from "./schema";
import { useEventOptions } from "./useEventOptions";
import { GALLERY_CATEGORIES } from "@/types/admin";

const MAX_FILES = 10;
const FIELDS = ["titleEn", "titleBn", "descriptionEn", "descriptionBn", "category", "event"];
interface Picked { file: File; preview: string }

/** Upload up to 10 photos at once. Each becomes its own photo (a draft, or published straight away) sharing the details below. */
function UploadForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const events = useEventOptions(true);
  const input = useRef<HTMLInputElement>(null);
  const [picked, setPicked] = useState<Picked[]>([]);
  const [v, setV] = useState({ titleEn: "", titleBn: "", descriptionEn: "", descriptionBn: "", category: "", event: "" });
  const [publishNow, setPublishNow] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [general, setGeneral] = useState<string[]>([]);
  const [percent, setPercent] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [over, setOver] = useState(false);

  // preview addresses are released when the screen closes
  const previews = useRef<string[]>([]);
  useEffect(() => () => previews.current.forEach((u) => URL.revokeObjectURL(u)), []);

  const add = (files: FileList | File[] | null) => {
    if (!files) return;
    const issues: string[] = [];
    const next: Picked[] = [];
    for (const file of Array.from(files)) {
      const bad = checkImageFile(file);
      if (bad) { issues.push(`${file.name}: ${bad}`); continue; }
      if (picked.length + next.length >= MAX_FILES) { issues.push(`Only ${MAX_FILES} photos can be uploaded at a time.`); break; }
      const preview = URL.createObjectURL(file);
      previews.current.push(preview);
      next.push({ file, preview });
    }
    setPicked((p) => [...p, ...next]);
    setGeneral(issues);
    if (input.current) input.current.value = "";
  };
  const remove = (i: number) => setPicked((p) => { URL.revokeObjectURL(p[i]?.preview ?? ""); return p.filter((_, j) => j !== i); });
  const onDrop = (e: DragEvent) => { e.preventDefault(); setOver(false); add(e.dataTransfer.files); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FormErrors = {};
    checkText(found, "titleEn", v.titleEn, "The English title", 3, 200, true);
    checkText(found, "titleBn", v.titleBn, "The Bangla title", 0, 200, false);
    checkText(found, "descriptionEn", v.descriptionEn, "The English description", 0, 1000, false);
    checkText(found, "descriptionBn", v.descriptionBn, "The Bangla description", 0, 1000, false);
    if (!v.category) found.category = "Please choose a category.";
    if (picked.length === 0) { setGeneral(["Choose at least one photo."]); setErrors(found); return; }
    if (Object.keys(found).length > 0) { setErrors(found); setGeneral([]); toast.error("Please fix the highlighted fields."); return; }

    setErrors({}); setGeneral([]); setSaving(true); setPercent(0);
    try {
      const created = await mediaService.uploadPhotos(picked.map((p) => p.file), { titleEn: v.titleEn.trim(), titleBn: v.titleBn.trim(), descriptionEn: v.descriptionEn.trim(), descriptionBn: v.descriptionBn.trim(), category: v.category, event: v.event }, setPercent);
      let failed = 0;
      if (publishNow) {
        const api = contentApi<AdminRecord>("gallery");
        for (const photo of created) { try { await api.transition(photo.id, "publish"); } catch { failed++; } }
      }
      const live = publishNow ? created.length - failed : 0;
      toast.success(publishNow ? `${live} photo${live === 1 ? "" : "s"} published${failed ? `, ${failed} saved as drafts (could not be published)` : ""}.` : `${created.length} photo${created.length === 1 ? "" : "s"} saved as drafts.`);
      navigate("/admin/gallery");
    } catch (err) {
      if (err instanceof ApiError && err.errors.length > 0) {
        const mapped = mapServerErrors(err.errors, FIELDS);
        setErrors(mapped.fields); setGeneral(mapped.general.length ? mapped.general : [err.message]);
      } else {
        setGeneral([err instanceof ApiError ? err.message : "The upload failed. Please try again."]);
      }
      toast.error("The photos were not uploaded.");
    } finally {
      setSaving(false); setPercent(null);
    }
  };

  const set = (k: keyof typeof v, value: string) => { setV((s) => ({ ...s, [k]: value })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };
  const total = useMemo(() => picked.reduce((sum, p) => sum + p.file.size, 0), [picked]);

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="mx-auto max-w-4xl space-y-8 pb-10">
      {general.length > 0 && <ul role="alert" className="list-disc rounded-xl bg-red-50 p-4 pl-9 text-red-900">{general.map((m) => <li key={m}>{m}</li>)}</ul>}

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8" aria-labelledby="photos-h">
        <h2 id="photos-h" className="font-display text-xl font-semibold text-forest">1. Choose the photos</h2>
        <input ref={input} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-label="Choose photos" onChange={(e) => add(e.target.files)} />
        <button type="button" onClick={() => input.current?.click()} disabled={saving || picked.length >= MAX_FILES}
          onDragOver={(e) => { e.preventDefault(); setOver(true); }} onDragLeave={() => setOver(false)} onDrop={onDrop}
          className={`flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed px-4 py-10 text-forest disabled:opacity-60 ${over ? "border-forest bg-mist" : "border-forest/30 bg-mist/50 hover:bg-mist"}`}>
          <ImagePlus aria-hidden className="h-9 w-9" />
          <span className="font-semibold">Click to choose photos, or drop them here</span>
          <span className="text-sm text-ink/70">Up to {MAX_FILES} at a time. JPEG, PNG or WebP, each up to 5 MB.</span>
        </button>
        {picked.length > 0 && (
          <>
            <ul className="flex flex-wrap gap-3">
              {picked.map((p, i) => (
                <li key={p.preview} className="relative">
                  <img src={p.preview} alt={p.file.name} className="h-28 w-28 rounded-xl object-cover ring-1 ring-forest/15" />
                  <button type="button" aria-label={`Remove ${p.file.name}`} disabled={saving} onClick={() => remove(i)} className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-red-700 text-white shadow-soft hover:bg-red-800 disabled:opacity-50"><X aria-hidden className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
            <p className="text-sm text-ink/70">{picked.length} photo{picked.length === 1 ? "" : "s"} selected ({(total / 1024 / 1024).toFixed(1)} MB). Nothing is uploaded until you press the button below.</p>
          </>
        )}
      </section>

      <section className="space-y-6 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8" aria-labelledby="details-h">
        <h2 id="details-h" className="font-display text-xl font-semibold text-forest">2. Describe them</h2>
        <p className="-mt-3 text-sm text-ink/70">All the photos share these details. You can edit each photo's details afterwards.</p>
        <LocalizedField id="up-title" label="Title" required maxLength={200} en={v.titleEn} bn={v.titleBn} errorEn={errors.titleEn} errorBn={errors.titleBn} onChange={(x) => { set("titleEn", x.en); set("titleBn", x.bn); }} />
        <LocalizedField id="up-desc" label="Description" multiline rows={3} maxLength={1000} en={v.descriptionEn} bn={v.descriptionBn} errorEn={errors.descriptionEn} errorBn={errors.descriptionBn} onChange={(x) => { set("descriptionEn", x.en); set("descriptionBn", x.bn); }} />
        <div className="grid gap-6 sm:grid-cols-2">
          <AdminField id="up-category" label="Category" required error={errors.category}>
            <select id="up-category" value={v.category} onChange={(e) => set("category", e.target.value)} className={inputClass} aria-invalid={!!errors.category} aria-describedby={describedBy("up-category", false, !!errors.category)}>
              <option value="">Choose…</option>
              {optionsOf(GALLERY_CATEGORIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </AdminField>
          <AdminField id="up-event" label="Event" hint="Optional: link the photos to an event." error={errors.event}>
            <select id="up-event" value={v.event} onChange={(e) => set("event", e.target.value)} className={inputClass} aria-describedby="up-event-hint">
              <option value="">Not linked to an event</option>
              {(events.data ?? []).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </AdminField>
        </div>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-mist/60 p-4">
          <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
          <span><span className="block font-semibold text-forest">Publish the photos right away</span><span className="block text-sm text-ink/70">Untick it to save them as drafts and publish them later.</span></span>
        </label>
      </section>

      {percent !== null && (
        <div role="status" aria-live="polite">
          <div role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 overflow-hidden rounded-full bg-mist"><div className="h-full bg-forest transition-[width]" style={{ width: `${percent}%` }} /></div>
          <p className="mt-1 text-sm text-ink/70">{percent < 100 ? `Uploading ${percent}%` : "Processing the photos"}</p>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Uploading" : publishNow ? `Upload and publish ${picked.length || ""} photo${picked.length === 1 ? "" : "s"}` : `Upload ${picked.length || ""} photo${picked.length === 1 ? "" : "s"}`}</Button>
        <Button to="/admin/gallery" variant="outline" size="lg">Cancel</Button>
      </div>
    </form>
  );
}

export default function GalleryUploadPage() {
  return (
    <>
      <Seo title="Upload photos" noIndex path="/admin/gallery/new" />
      <RequireAuth permission={GALLERY_DEF.perms.create}>
        <AdminShell title="Upload photos"><UploadForm /></AdminShell>
      </RequireAuth>
    </>
  );
}
