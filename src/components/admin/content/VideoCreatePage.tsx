import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { Film, Link2, Upload } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { ApiError, api } from "@/services/api";
import { contentApi } from "@/services/adminContentService";
import { mediaService } from "@/services/mediaService";
import { VIDEO_CATEGORIES, type AdminRecord } from "@/types/admin";
import type { ApiResponse } from "@/types";
import { cn } from "@/utils/cn";
import { parseYouTubeId, youtubeThumbnail } from "@/utils/youtube";
import { AdminField, describedBy, LocalizedField } from "./fields";
import { checkText, formatBytes, mapServerErrors, type FormErrors } from "./forms";
import { VIDEO_DEF } from "./resourceDefs";
import { optionsOf } from "./schema";

const MAX_VIDEO_BYTES = 200 * 1024 * 1024;
const VIDEO_TYPES = ["video/mp4", "video/webm", "video/quicktime"];
const FIELDS = ["titleEn", "titleBn", "descriptionEn", "descriptionBn", "category", "url", "publicId"];

function checkVideoFile(file: File): string | null {
  if (!VIDEO_TYPES.includes(file.type)) return "Please choose an MP4, WebM or MOV video.";
  if (file.size > MAX_VIDEO_BYTES) return "That video is larger than 200 MB. Please choose a smaller one, or put it on YouTube and paste the link.";
  return null;
}

type Source = "YOUTUBE" | "UPLOAD";

/** Add a video from a YouTube link, or upload a file (it goes straight to the video host, not through our server). */
function VideoForm() {
  const navigate = useNavigate();
  const toast = useToast();
  const [source, setSource] = useState<Source>("YOUTUBE");
  const [url, setUrl] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [v, setV] = useState({ titleEn: "", titleBn: "", descriptionEn: "", descriptionBn: "", category: "" });
  const [publishNow, setPublishNow] = useState(true);
  const [errors, setErrors] = useState<FormErrors>({});
  const [general, setGeneral] = useState<string[]>([]);
  const [stage, setStage] = useState<null | { label: string; percent?: number }>(null);

  const ytId = url.trim() ? parseYouTubeId(url) : null;
  const saving = stage !== null;
  const set = (k: keyof typeof v, value: string) => { setV((s) => ({ ...s, [k]: value })); setErrors((e) => { const n = { ...e }; delete n[k]; return n; }); };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found: FormErrors = {};
    checkText(found, "titleEn", v.titleEn, "The English title", 3, 200, true);
    checkText(found, "titleBn", v.titleBn, "The Bangla title", 0, 200, false);
    checkText(found, "descriptionEn", v.descriptionEn, "The English description", 10, 1000, false);
    checkText(found, "descriptionBn", v.descriptionBn, "The Bangla description", 0, 1000, false);
    if (!v.category) found.category = "Please choose a category.";
    if (source === "YOUTUBE" && !ytId) found.url = url.trim() ? "That is not a YouTube link. Paste the address of the video, for example https://www.youtube.com/watch?v=…" : "Paste the YouTube link.";
    if (source === "UPLOAD") { const bad = file ? checkVideoFile(file) : "Choose a video file."; if (bad) found.publicId = bad; }
    if (Object.keys(found).length > 0) { setErrors(found); setGeneral([]); toast.error("Please fix the highlighted fields."); return; }

    setErrors({}); setGeneral([]);
    const text = {
      title: v.titleBn.trim() ? { en: v.titleEn.trim(), bn: v.titleBn.trim() } : { en: v.titleEn.trim() },
      ...(v.descriptionEn.trim() ? { description: v.descriptionBn.trim() ? { en: v.descriptionEn.trim(), bn: v.descriptionBn.trim() } : { en: v.descriptionEn.trim() } } : {}),
      category: v.category,
    };
    try {
      let body: Record<string, unknown>;
      if (source === "YOUTUBE") {
        body = { videoType: "YOUTUBE", url: url.trim(), ...text };
      } else {
        setStage({ label: "Uploading the video", percent: 0 });
        const publicId = await mediaService.uploadVideo(file as File, (percent) => setStage({ label: "Uploading the video", percent }));
        body = { videoType: "CLOUDINARY", publicId, ...text };
      }
      setStage({ label: "Saving" });
      const created = (await api.post<ApiResponse<AdminRecord>>("/videos", body, { requiresAuth: true })).data.data;
      let published = false;
      if (publishNow) { try { await contentApi<AdminRecord>("videos").transition(created.id, "publish"); published = true; } catch { /* stays a draft; said below */ } }
      toast.success(publishNow ? (published ? "Video published." : "Video saved as a draft, but it could not be published.") : "Video saved as a draft.");
      navigate(`/admin/videos/${created.id}`, { state: { record: created } });
    } catch (err) {
      if (err instanceof ApiError && err.errors.length > 0) {
        const mapped = mapServerErrors(err.errors, FIELDS);
        setErrors(mapped.fields); setGeneral(mapped.general);
      } else if (source === "UPLOAD" && err instanceof ApiError && !err.code) {
        setGeneral(["The video could not be uploaded. Check that it is an MP4, WebM or MOV file under 200 MB, and try again."]);
      } else {
        setGeneral([err instanceof ApiError ? err.message : "That did not work. Please try again."]);
      }
      toast.error("The video was not added.");
    } finally {
      setStage(null);
    }
  };

  const tab = (s: Source, label: string, Icon: typeof Link2) => (
    <button type="button" role="tab" aria-selected={source === s} disabled={saving} onClick={() => setSource(s)}
      className={cn("inline-flex min-h-11 items-center gap-2 rounded-xl px-4 font-semibold", source === s ? "bg-forest text-white" : "bg-white text-forest ring-1 ring-forest/25 hover:bg-mist")}><Icon aria-hidden className="h-5 w-5" />{label}</button>
  );

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="mx-auto max-w-4xl space-y-8 pb-10">
      {general.length > 0 && <ul role="alert" className="list-disc rounded-xl bg-red-50 p-4 pl-9 text-red-900">{general.map((m) => <li key={m}>{m}</li>)}</ul>}

      <section className="space-y-4 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8" aria-labelledby="src-h">
        <h2 id="src-h" className="font-display text-xl font-semibold text-forest">1. Where is the video?</h2>
        <div role="tablist" aria-label="Video source" className="flex flex-wrap gap-2">{tab("YOUTUBE", "A YouTube link", Link2)}{tab("UPLOAD", "Upload a file", Upload)}</div>

        {source === "YOUTUBE" ? (
          <div role="tabpanel" className="space-y-3">
            <AdminField id="video-url" label="YouTube link" required hint="Paste the address of the video. Only YouTube links are accepted." error={errors.url}>
              <input id="video-url" type="url" value={url} onChange={(e) => { setUrl(e.target.value); setErrors((x) => { const n = { ...x }; delete n.url; return n; }); }} placeholder="https://www.youtube.com/watch?v=…" className={inputClass} aria-invalid={!!errors.url} aria-describedby={describedBy("video-url", true, !!errors.url)} />
            </AdminField>
            {ytId && <div className="flex items-center gap-4 rounded-xl bg-mist/60 p-3"><img src={youtubeThumbnail(ytId)} alt="Video thumbnail" className="h-20 w-36 rounded-lg object-cover" /><p className="text-sm text-ink/80">Link recognised. This is the thumbnail visitors will see.</p></div>}
          </div>
        ) : (
          <div role="tabpanel" className="space-y-3">
            <p id="video-file-hint" className="text-sm text-ink/70">MP4, WebM or MOV, up to 200 MB. The upload can take several minutes: keep this page open.</p>
            <input id="video-file" type="file" accept="video/mp4,video/webm,video/quicktime" aria-describedby={describedBy("video-file", true, !!errors.publicId)} aria-invalid={!!errors.publicId}
              onChange={(e) => { setFile(e.target.files?.[0] ?? null); setErrors((x) => { const n = { ...x }; delete n.publicId; return n; }); }}
              className="block w-full rounded-xl bg-white p-3 ring-1 ring-forest/25 file:mr-4 file:rounded-lg file:border-0 file:bg-forest file:px-4 file:py-2 file:font-semibold file:text-white" />
            {file && <p className="flex items-center gap-2 text-sm text-ink/80"><Film aria-hidden className="h-4 w-4" />{file.name} ({formatBytes(file.size)})</p>}
            {errors.publicId && <p id="video-file-error" role="alert" className="text-sm font-medium text-red-700">{errors.publicId}</p>}
          </div>
        )}
      </section>

      <section className="space-y-6 rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8" aria-labelledby="vd-h">
        <h2 id="vd-h" className="font-display text-xl font-semibold text-forest">2. Describe it</h2>
        <LocalizedField id="vd-title" label="Title" required maxLength={200} en={v.titleEn} bn={v.titleBn} errorEn={errors.titleEn} errorBn={errors.titleBn} onChange={(x) => { set("titleEn", x.en); set("titleBn", x.bn); }} />
        <LocalizedField id="vd-desc" label="Description" multiline rows={3} maxLength={1000} en={v.descriptionEn} bn={v.descriptionBn} errorEn={errors.descriptionEn} errorBn={errors.descriptionBn} onChange={(x) => { set("descriptionEn", x.en); set("descriptionBn", x.bn); }} />
        <AdminField id="vd-category" label="Category" required error={errors.category}>
          <select id="vd-category" value={v.category} onChange={(e) => set("category", e.target.value)} className={inputClass} aria-invalid={!!errors.category} aria-describedby={describedBy("vd-category", false, !!errors.category)}>
            <option value="">Choose…</option>
            {optionsOf(VIDEO_CATEGORIES).map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
          </select>
        </AdminField>
        <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-mist/60 p-4">
          <input type="checkbox" checked={publishNow} onChange={(e) => setPublishNow(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
          <span><span className="block font-semibold text-forest">Publish the video right away</span><span className="block text-sm text-ink/70">Untick it to save a draft and publish later.</span></span>
        </label>
      </section>

      {stage && (
        <div role="status" aria-live="polite">
          {stage.percent !== undefined && <div role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={stage.percent} className="h-2 overflow-hidden rounded-full bg-mist"><div className="h-full bg-forest transition-[width]" style={{ width: `${stage.percent}%` }} /></div>}
          <p className="mt-1 text-sm text-ink/70">{stage.label}{stage.percent !== undefined ? ` ${stage.percent}%` : ""}</p>
        </div>
      )}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={saving}>{saving ? "Please wait" : publishNow ? "Add and publish" : "Add as a draft"}</Button>
        <Button to="/admin/videos" variant="outline" size="lg">Cancel</Button>
      </div>
    </form>
  );
}

export default function VideoCreatePage() {
  return (
    <>
      <Seo title="Add a video" noIndex path="/admin/videos/new" />
      <RequireAuth permission={VIDEO_DEF.perms.create}>
        <AdminShell title="Add a video"><VideoForm /></AdminShell>
      </RequireAuth>
    </>
  );
}
