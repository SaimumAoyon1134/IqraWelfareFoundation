import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { FileText, ImagePlus, Trash2, Upload, X } from "lucide-react";
import { Button, inputClass } from "@/components/common";
import { ApiError } from "@/services/api";
import { mediaService } from "@/services/mediaService";
import type { UploadedFile, UploadedImage } from "@/types/admin";
import { cn } from "@/utils/cn";
import { checkImageFile, checkPdfFile, formatBytes, thumbUrl } from "./forms";

/** Label, optional hint, the control, and an error message wired for screen readers. */
export function AdminField({ id, label, required, hint, error, children }: { id: string; label: string; required?: boolean; hint?: string; error?: string | undefined; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-semibold text-forest">
        {label}{required ? <span aria-hidden className="ml-1 text-red-700">*</span> : <span className="ml-1 font-normal text-ink/70">(optional)</span>}
      </label>
      {hint && <p id={`${id}-hint`} className="mb-2 text-sm text-ink/70">{hint}</p>}
      {children}
      {error && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{error}</p>}
    </div>
  );
}

export const describedBy = (id: string, hint: boolean, error: boolean) => [hint ? `${id}-hint` : "", error ? `${id}-error` : ""].filter(Boolean).join(" ") || undefined;

// ------------------------------------------------------------------ English + Bangla
interface LocalizedProps {
  id: string; label: string; en: string; bn: string; onChange: (v: { en: string; bn: string }) => void;
  multiline?: boolean; rows?: number; maxLength: number; required?: boolean; hint?: string;
  /** false for "one per line" lists, where a total character count would mislead */
  showCount?: boolean;
  errorEn?: string | undefined; errorBn?: string | undefined;
}

/** One field in two languages, behind two tabs. Bangla is optional: the site shows English when it is empty. */
export function LocalizedField({ id, label, en, bn, onChange, multiline, rows = 4, maxLength, required, hint, showCount = true, errorEn, errorBn }: LocalizedProps) {
  const [lang, setLang] = useState<"en" | "bn">("en");
  // A message always becomes visible: jump to the language that has the problem.
  useEffect(() => { if (errorEn) setLang("en"); else if (errorBn) setLang("bn"); }, [errorEn, errorBn]);

  const value = lang === "en" ? en : bn;
  const error = lang === "en" ? errorEn : errorBn;
  const inputId = `${id}-${lang}`;
  const props = {
    id: inputId, value, maxLength: maxLength + 500, lang: lang === "bn" ? "bn" : "en", className: cn(inputClass, multiline && "min-h-32 resize-y"),
    "aria-invalid": !!error, "aria-describedby": describedBy(inputId, !!hint, !!error),
    onChange: (e: { target: { value: string } }) => onChange(lang === "en" ? { en: e.target.value, bn } : { en, bn: e.target.value }),
  };
  const tabs = [
    { key: "en" as const, label: "English", filled: en.trim().length > 0, bad: !!errorEn },
    { key: "bn" as const, label: "বাংলা (Bangla)", filled: bn.trim().length > 0, bad: !!errorBn },
  ];
  return (
    <div>
      <div className="mb-2 flex flex-wrap items-end justify-between gap-2">
        <label htmlFor={inputId} className="font-semibold text-forest">{label}{required ? <span aria-hidden className="ml-1 text-red-700">*</span> : <span className="ml-1 font-normal text-ink/70">(optional)</span>}</label>
        <div role="tablist" aria-label={`${label}: language`} className="inline-flex rounded-xl bg-mist p-1 text-sm">
          {tabs.map((t) => (
            <button
              key={t.key} type="button" role="tab" aria-selected={lang === t.key} aria-controls={`${id}-panel`} id={`${id}-tab-${t.key}`}
              onClick={() => setLang(t.key)}
              className={cn("rounded-lg px-3 py-1.5 font-semibold transition-colors", lang === t.key ? "bg-white text-forest shadow-soft" : "text-ink/70 hover:text-forest")}
            >
              {t.label}
              {t.bad ? <span aria-label="has a problem" className="ml-1 text-red-700">!</span> : t.filled ? <span aria-label="filled in" className="ml-1 text-emerald">✓</span> : null}
            </button>
          ))}
        </div>
      </div>
      {hint && lang === "en" && <p id={`${inputId}-hint`} className="mb-2 text-sm text-ink/70">{hint}</p>}
      {lang === "bn" && <p id={`${inputId}-hint`} className="mb-2 text-sm text-ink/70">Optional. If this is empty, visitors who choose Bangla see the English text.</p>}
      <div role="tabpanel" id={`${id}-panel`} aria-labelledby={`${id}-tab-${lang}`}>
        {multiline ? <textarea rows={rows} {...props} /> : <input type="text" {...props} />}
      </div>
      <div className="mt-1 flex justify-between gap-3 text-sm">
        <span>{error && <span id={`${inputId}-error`} role="alert" className="font-medium text-red-700">{error}</span>}</span>
        {showCount && <span className={cn("tabular-nums", value.trim().length > maxLength ? "font-semibold text-red-700" : "text-ink/70")}>{value.trim().length}/{maxLength}</span>}
      </div>
    </div>
  );
}

// ------------------------------------------------------------------ uploads
function useUploader<T>(run: (file: File, onProgress: (p: number) => void) => Promise<T>, check: (f: File) => string | null) {
  const [percent, setPercent] = useState<number | null>(null);
  const [problem, setProblem] = useState<string | null>(null);
  const input = useRef<HTMLInputElement>(null);
  const pick = async (file: File | undefined): Promise<T | null> => {
    if (!file) return null;
    setProblem(null);
    const message = check(file);
    if (message) { setProblem(message); return null; }
    setPercent(0);
    try {
      return await run(file, setPercent);
    } catch (err) {
      setProblem(err instanceof ApiError ? err.message : "The upload failed. Please try again.");
      return null;
    } finally {
      setPercent(null);
      if (input.current) input.current.value = ""; // choosing the same file again must work
    }
  };
  return { percent, problem, input, pick };
}

const forgetUpload = (uploadId?: string) => { if (uploadId) void mediaService.discard(uploadId).catch(() => undefined); };

function Progress({ percent }: { percent: number }) {
  return (
    <div role="progressbar" aria-label="Upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={percent} className="h-2 w-full overflow-hidden rounded-full bg-mist">
      <div className="h-full bg-forest transition-[width]" style={{ width: `${percent}%` }} />
    </div>
  );
}

export function ImageUploadField({ id, label, value, onChange, hint, error, stacked = false }: { id: string; label: string; value: UploadedImage | null; onChange: (v: UploadedImage | null) => void; hint?: string; error?: string | undefined; /** Buttons under the picture, for a narrow column */ stacked?: boolean }) {
  const { percent, problem, input, pick } = useUploader((f, p) => mediaService.uploadImage(f, p), checkImageFile);
  const choose = async (file: File | undefined) => {
    const r = await pick(file);
    if (!r) return;
    forgetUpload(value?.uploadId); // the picture it replaces was never saved
    onChange({ url: r.url, publicId: r.publicId, ...(r.width ? { width: r.width } : {}), ...(r.height ? { height: r.height } : {}), uploadId: r.id });
  };
  const shown = problem ?? error;
  return (
    <div>
      <p id={`${id}-label`} className="mb-1 font-semibold text-forest">{label}<span className="ml-1 font-normal text-ink/70">(optional)</span></p>
      <p id={`${id}-hint`} className="mb-2 text-sm text-ink/70">{hint ?? "JPEG, PNG or WebP, up to 5 MB."}</p>
      <input ref={input} id={id} type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" aria-labelledby={`${id}-label`} aria-describedby={describedBy(id, true, !!shown)} onChange={(e) => void choose(e.target.files?.[0])} />
      {value ? (
        <div className={cn("flex flex-col gap-3", !stacked && "sm:flex-row sm:items-start")}>
          <img src={value.url} alt="Selected picture" width={value.width} height={value.height} className="max-h-48 w-auto max-w-full rounded-xl object-cover ring-1 ring-forest/15" />
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => input.current?.click()} disabled={percent !== null} leftIcon={<Upload aria-hidden className="h-4 w-4" />}>Replace</Button>
            <Button variant="outline-danger" size="sm" onClick={() => { forgetUpload(value.uploadId); onChange(null); }} disabled={percent !== null} leftIcon={<Trash2 aria-hidden className="h-4 w-4" />}>Remove</Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} disabled={percent !== null} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-forest/30 bg-mist/50 px-4 py-8 text-forest hover:bg-mist disabled:opacity-60">
          <ImagePlus aria-hidden className="h-8 w-8" />
          <span className="font-semibold">Choose a picture</span>
        </button>
      )}
      {percent !== null && <div className="mt-3"><Progress percent={percent} /><p className="mt-1 text-sm text-ink/70" role="status">Uploading {percent}%</p></div>}
      {shown && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{shown}</p>}
    </div>
  );
}

export function PdfUploadField({ id, label, value, onChange, hint, error }: { id: string; label: string; value: UploadedFile | null; onChange: (v: UploadedFile | null) => void; hint?: string; error?: string | undefined }) {
  const { percent, problem, input, pick } = useUploader((f, p) => mediaService.uploadDocument(f, p), checkPdfFile);
  const choose = async (file: File | undefined) => {
    const r = await pick(file);
    if (!r) return;
    forgetUpload(value?.uploadId);
    onChange({ url: r.url, publicId: r.publicId, ...(r.bytes ? { bytes: r.bytes } : {}), uploadId: r.id });
  };
  const shown = problem ?? error;
  return (
    <div>
      <p id={`${id}-label`} className="mb-1 font-semibold text-forest">{label}<span className="ml-1 font-normal text-ink/70">(optional)</span></p>
      <p id={`${id}-hint`} className="mb-2 text-sm text-ink/70">{hint ?? "A PDF up to 10 MB."}</p>
      <input ref={input} id={id} type="file" accept="application/pdf" className="sr-only" aria-labelledby={`${id}-label`} aria-describedby={describedBy(id, true, !!shown)} onChange={(e) => void choose(e.target.files?.[0])} />
      {value ? (
        <div className="flex flex-col gap-3 rounded-xl bg-mist/60 p-4 sm:flex-row sm:items-center">
          <FileText aria-hidden className="h-8 w-8 shrink-0 text-forest" />
          <div className="min-w-0 flex-1">
            <p className="font-semibold text-forest">PDF attached{value.bytes ? ` (${formatBytes(value.bytes)})` : ""}</p>
            <a href={value.url} target="_blank" rel="noopener noreferrer" className="text-sm font-semibold text-forest underline underline-offset-4">Open to check it</a>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" size="sm" onClick={() => input.current?.click()} disabled={percent !== null} leftIcon={<Upload aria-hidden className="h-4 w-4" />}>Replace</Button>
            <Button variant="outline-danger" size="sm" onClick={() => { forgetUpload(value.uploadId); onChange(null); }} disabled={percent !== null} leftIcon={<Trash2 aria-hidden className="h-4 w-4" />}>Remove</Button>
          </div>
        </div>
      ) : (
        <button type="button" onClick={() => input.current?.click()} disabled={percent !== null} className="flex w-full flex-col items-center gap-2 rounded-xl border-2 border-dashed border-forest/30 bg-mist/50 px-4 py-6 text-forest hover:bg-mist disabled:opacity-60">
          <FileText aria-hidden className="h-8 w-8" />
          <span className="font-semibold">Attach a PDF</span>
        </button>
      )}
      {percent !== null && <div className="mt-3"><Progress percent={percent} /><p className="mt-1 text-sm text-ink/70" role="status">Uploading {percent}%</p></div>}
      {shown && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{shown}</p>}
    </div>
  );
}

/** Several pictures for one item (up to `max`). Each is uploaded as soon as it is chosen. */
export function ImagesField({ id, label, value, onChange, max, hint, error }: { id: string; label: string; value: UploadedImage[]; onChange: (v: UploadedImage[]) => void; max: number; hint?: string; error?: string | undefined }) {
  const input = useRef<HTMLInputElement>(null);
  const [progress, setProgress] = useState<{ index: number; total: number; percent: number } | null>(null);
  const [problems, setProblems] = useState<string[]>([]);

  const add = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const room = Math.max(0, max - value.length);
    const chosen = Array.from(files).slice(0, room);
    const issues: string[] = files.length > room ? [`Only ${room} more picture${room === 1 ? "" : "s"} can be added (the limit is ${max}).`] : [];
    const added: UploadedImage[] = [];
    for (let i = 0; i < chosen.length; i++) {
      const file = chosen[i] as File;
      const bad = checkImageFile(file);
      if (bad) { issues.push(`${file.name}: ${bad}`); continue; }
      setProgress({ index: i + 1, total: chosen.length, percent: 0 });
      try {
        const r = await mediaService.uploadImage(file, (percent) => setProgress({ index: i + 1, total: chosen.length, percent }));
        added.push({ url: r.url, publicId: r.publicId, ...(r.width ? { width: r.width } : {}), ...(r.height ? { height: r.height } : {}), uploadId: r.id });
      } catch (err) {
        issues.push(`${file.name}: ${err instanceof ApiError ? err.message : "the upload failed"}`);
      }
    }
    setProgress(null);
    setProblems(issues);
    if (input.current) input.current.value = "";
    if (added.length > 0) onChange([...value, ...added]);
  };

  const shown = error ?? undefined;
  return (
    <div>
      <p id={`${id}-label`} className="mb-1 font-semibold text-forest">{label}<span className="ml-1 font-normal text-ink/70">(optional)</span></p>
      <p id={`${id}-hint`} className="mb-2 text-sm text-ink/70">{hint ?? `Up to ${max} pictures. JPEG, PNG or WebP, each up to 5 MB.`}</p>
      <input ref={input} id={id} type="file" multiple accept="image/jpeg,image/png,image/webp" className="sr-only" aria-labelledby={`${id}-label`} onChange={(e) => void add(e.target.files)} />
      {value.length > 0 && (
        <ul className="mb-3 flex flex-wrap gap-3">
          {value.map((img, i) => (
            <li key={img.publicId} className="relative">
              <img src={thumbUrl(img.url, 220) ?? img.url} alt={`Picture ${i + 1}`} className="h-28 w-28 rounded-xl object-cover ring-1 ring-forest/15" />
              <button type="button" aria-label={`Remove picture ${i + 1}`} disabled={progress !== null} onClick={() => { forgetUpload(img.uploadId); onChange(value.filter((x) => x.publicId !== img.publicId)); }}
                className="absolute -right-2 -top-2 grid h-7 w-7 place-items-center rounded-full bg-red-700 text-white shadow-soft hover:bg-red-800 disabled:opacity-50"><X aria-hidden className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
      {value.length < max && (
        <Button variant="outline" size="sm" onClick={() => input.current?.click()} disabled={progress !== null} leftIcon={<ImagePlus aria-hidden className="h-4 w-4" />}>{value.length === 0 ? "Add pictures" : "Add more pictures"}</Button>
      )}
      {progress && <div className="mt-3"><Progress percent={progress.percent} /><p className="mt-1 text-sm text-ink/70" role="status">Uploading picture {progress.index} of {progress.total}: {progress.percent}%</p></div>}
      {problems.length > 0 && <ul role="alert" className="mt-2 list-disc pl-5 text-sm font-medium text-red-700">{problems.map((p) => <li key={p}>{p}</li>)}</ul>}
      {shown && <p id={`${id}-error`} role="alert" className="mt-2 text-sm font-medium text-red-700">{shown}</p>}
    </div>
  );
}

/** Stable id for form controls that need one. */
export const useFieldId = (name: string) => `${useId()}-${name}`;
