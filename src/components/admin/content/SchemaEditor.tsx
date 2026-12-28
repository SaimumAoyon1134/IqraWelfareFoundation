import { useMemo, useRef, type ReactNode } from "react";
import { inputClass } from "@/components/common";
import { useAuth } from "@/hooks/useAuth";
import type { AdminRecord, UploadedImage } from "@/types/admin";
import { EditorFrame } from "./EditorFrame";
import { AdminField, describedBy, ImagesField, ImageUploadField, LocalizedField } from "./fields";
import { publicationOf, type ResourceDef } from "./resourceDefs";
import { buildPayload, defaultValues, keysOf, knownKeys, validateValues, valuesFromRecord, type FieldDef, type Values } from "./schema";
import { useContentEditor } from "./useContentEditor";
import { useEventOptions } from "./useEventOptions";

const WIDE = new Set<FieldDef["kind"]>(["localized", "list", "image", "images", "checkbox"]);
const str = (v: unknown) => (typeof v === "string" ? v : "");

/**
 * One editing screen for any content type: it draws the fields of a ResourceDef, and the shared hook does the saving,
 * publishing, status changes, deleting and error handling. `info` adds a read-only panel for saved items.
 */
export function SchemaEditor({ def, record, info }: { def: ResourceDef; record: AdminRecord | null; info?: (r: AdminRecord) => ReactNode }) {
  const { fields } = def;
  const { can } = useAuth();
  const initialForm = useMemo(() => (record ? valuesFromRecord(fields, record) : defaultValues(fields, def.defaults)), [def, fields, record]);
  const savedValues = useRef<Values | undefined>(undefined);
  const ed = useContentEditor<Values, AdminRecord>({
    resource: def.resource, adminPath: def.adminPath, singular: def.singular, initialForm, record,
    fromRecord: (r) => valuesFromRecord(fields, r),
    validate: (f, mode) => validateValues(fields, f, mode, def.cross, savedValues.current),
    toPayload: (f, mode) => buildPayload(fields, f, mode),
    knownFields: knownKeys(fields),
  });
  const saved = ed.record;
  savedValues.current = saved ? valuesFromRecord(fields, saved) : undefined;

  const wantsEvents = fields.some((f) => f.kind === "select" && f.optionsFrom === "events");
  const events = useEventOptions(wantsEvents);
  const { form, set, errors } = ed;
  const status = saved ? publicationOf(def, saved) : null;
  const idOf = (name: string) => `${def.resource}-${name.replace(/\./g, "-")}`;

  const input = (f: FieldDef): ReactNode => {
    const id = idOf(f.name);
    const err = errors[f.name];
    const hint = f.hint ? (f.keep && saved ? `${f.hint} Once saved it can be changed but not removed.` : f.hint) : f.keep && saved ? "Once saved it can be changed but not removed." : undefined;
    const aria = { id, "aria-invalid": !!err, "aria-describedby": describedBy(id, !!hint, !!err) };
    switch (f.kind) {
      case "localized": {
        const k = keysOf(f.name);
        return <LocalizedField id={id} label={f.label} required={f.required === true} multiline={f.multiline === true} rows={f.rows ?? 4} maxLength={f.max} {...(hint ? { hint } : {})}
          en={str(form[k.en])} bn={str(form[k.bn])} errorEn={errors[k.en]} errorBn={errors[k.bn]} onChange={(v) => { set(k.en, v.en); set(k.bn, v.bn); }} />;
      }
      case "list": {
        const k = keysOf(f.name);
        return <LocalizedField id={id} label={f.label} multiline rows={4} showCount={false} maxLength={f.maxLen} {...(hint ? { hint } : {})}
          en={str(form[k.en])} bn={str(form[k.bn])} errorEn={errors[k.en]} errorBn={errors[k.bn]} onChange={(v) => { set(k.en, v.en); set(k.bn, v.bn); }} />;
      }
      case "text":
        return <AdminField id={id} label={f.label} required={f.required === true} {...(hint ? { hint } : {})} error={err}><input {...aria} type={f.inputType ?? "text"} value={str(form[f.name])} placeholder={f.placeholder} maxLength={f.max + 50} className={inputClass} onChange={(e) => set(f.name, e.target.value)} /></AdminField>;
      case "number":
        return <AdminField id={id} label={f.label} required={f.required === true} {...(hint ? { hint } : {})} error={err}><input {...aria} type="number" inputMode="numeric" min={f.min} max={f.max} step={1} value={str(form[f.name])} className={inputClass} onChange={(e) => set(f.name, e.target.value)} /></AdminField>;
      case "date":
        return <AdminField id={id} label={f.label} required={f.required === true} {...(hint ? { hint } : {})} error={err}><input {...aria} type="date" value={str(form[f.name])} className={inputClass} onChange={(e) => set(f.name, e.target.value)} /></AdminField>;
      case "datetime":
        return <AdminField id={id} label={f.label} required={f.required === true} {...(hint ? { hint } : {})} error={err}><input {...aria} type="datetime-local" value={str(form[f.name])} className={inputClass} onChange={(e) => set(f.name, e.target.value)} /></AdminField>;
      case "select": {
        const options = f.optionsFrom === "events" ? events.data ?? [] : f.options ?? [];
        const current = str(form[f.name]);
        const shown = current && !options.some((o) => o.value === current) ? [...options, { value: current, label: "Linked event" }] : options;
        return (
          <AdminField id={id} label={f.label} required={f.required === true} {...(hint ? { hint } : {})} error={err}>
            <select {...aria} value={current} className={inputClass} onChange={(e) => set(f.name, e.target.value)}>
              <option value="">{f.blankLabel ?? (f.required ? "Choose…" : "None")}</option>
              {shown.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
            </select>
          </AdminField>
        );
      }
      case "checkbox":
        return (
          <label className="flex cursor-pointer items-start gap-3 rounded-xl bg-mist/60 p-4">
            <input type="checkbox" checked={form[f.name] === true} onChange={(e) => set(f.name, e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
            <span><span className="block font-semibold text-forest">{f.label}</span>{f.hint && <span className="block text-sm text-ink/70">{f.hint}</span>}</span>
          </label>
        );
      case "image":
        return <ImageUploadField id={id} label={f.label} value={(form[f.name] as UploadedImage | null | undefined) ?? null} onChange={(v) => set(f.name, v)} error={err} {...(f.hint ? { hint: f.hint } : {})} />;
      case "images":
        return <ImagesField id={id} label={f.label} max={f.max} value={Array.isArray(form[f.name]) ? (form[f.name] as UploadedImage[]) : []} onChange={(v) => set(f.name, v)} error={err} {...(f.hint ? { hint: f.hint } : {})} />;
    }
  };

  return (
    <EditorFrame
      heading={saved ? def.heading(saved) : def.newHeading} listPath={def.adminPath} listLabel={def.listLabel} singular={def.singular}
      perms={{ publish: def.perms.publish, delete: def.perms.delete }} status={status} updatedAt={saved?.updatedAt} publishedAt={saved?.publishedAt}
      publicUrl={saved && status === "PUBLISHED" ? def.publicPath?.(saved) ?? null : null}
      busy={ed.busy} dirty={ed.dirty} general={ed.general} onSave={() => void ed.save()} onPublish={() => void ed.publish()} onChange={(a) => void ed.change(a)} onDelete={() => void ed.remove()}
    >
      {saved && info?.(saved)}
      <form onSubmit={(e) => { e.preventDefault(); void ed.save(); }} noValidate className="rounded-2xl bg-white p-5 shadow-soft ring-1 ring-forest/10 sm:p-8">
        <div className="grid gap-x-6 gap-y-8 sm:grid-cols-2">
          {fields.map((f) => {
            if (f.createOnly && saved) {
              return (
                <div key={f.name} className="sm:col-span-2">
                  <p className="font-semibold text-forest">{f.label}</p>
                  <p className="mt-1 break-all text-sm text-ink/70">{String(saved[f.name] ?? "")} <span className="text-ink/50">(fixed once created, so links keep working)</span></p>
                </div>
              );
            }
            return <div key={f.name} className={WIDE.has(f.kind) ? "sm:col-span-2" : ""}>{input(f)}</div>;
          })}
        </div>
      </form>
      {!can(def.perms.publish) && <p className="mt-4 text-sm text-ink/70">Your account can save drafts but not publish.</p>}
    </EditorFrame>
  );
}
