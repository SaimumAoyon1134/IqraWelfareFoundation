import type { ImageRef, UploadedImage } from "../../../types/admin";
import { checkText, HTML_TAG, imageRef, type FormErrors } from "./forms";

/* A tiny form engine. Each content type is a list of field definitions; this file turns them into form values,
 * validation messages and the exact payload the server accepts. No React in here, so it is easy to test. */

export type Values = Record<string, unknown>;
export type Mode = "create" | "update";

interface Base {
  /** The server's field name. A dot means "inside an object" (socialLinks.facebook). */
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** The server accepts null to clear it. Without this, an optional field cannot be emptied once saved. */
  nullable?: boolean;
  /** Optional, not clearable: once it has a value it can be changed but not removed (a server rule). */
  keep?: boolean;
  /** Only when creating (the web address is fixed afterwards) */
  createOnly?: boolean;
}
export interface LocalizedDef extends Base { kind: "localized"; min: number; max: number; multiline?: boolean; rows?: number }
export interface ListDef extends Base { kind: "list"; maxItems: number; maxLen: number }
export interface TextDef extends Base { kind: "text"; min?: number; max: number; inputType?: "text" | "email" | "tel" | "url"; placeholder?: string; check?: (value: string) => string | null }
export interface NumberDef extends Base { kind: "number"; min: number; max: number }
export interface DateDef extends Base { kind: "date" }
export interface DateTimeDef extends Base { kind: "datetime" }
export interface SelectDef extends Base { kind: "select"; options?: { value: string; label: string }[]; optionsFrom?: "events"; blankLabel?: string }
export interface CheckboxDef extends Base { kind: "checkbox" }
export interface ImageDef extends Base { kind: "image" }
export interface ImagesDef extends Base { kind: "images"; max: number }
export type FieldDef = LocalizedDef | ListDef | TextDef | NumberDef | DateDef | DateTimeDef | SelectDef | CheckboxDef | ImageDef | ImagesDef;

// ------------------------------------------------------------------ helpers
export const keysOf = (name: string) => ({ en: `${name}En`, bn: `${name}Bn` });
const str = (v: unknown): string => (typeof v === "string" ? v : "");
const getPath = (obj: unknown, path: string): unknown =>
  path.split(".").reduce<unknown>((o, k) => (o && typeof o === "object" ? (o as Record<string, unknown>)[k] : undefined), obj);
export const splitLines = (text: string): string[] => text.split("\n").map((l) => l.trim()).filter(Boolean);
const DATE = /^\d{4}-\d{2}-\d{2}$/;
const DATETIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/;

/** Bangladesh has no daylight saving: local time is always UTC+6. */
export const toDhakaLocal = (iso: string): string => {
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? "" : new Date(t + 6 * 3_600_000).toISOString().slice(0, 16);
};
export const fromDhakaLocal = (local: string): string => `${local}:00+06:00`;

/** "FOOD_DISTRIBUTION" -> "Food distribution" */
/** Backend codes whose visible name differs from the code itself. */
const LABEL_OVERRIDES: Record<string, string> = { GENERAL_MEMBER: "Advisory council member", REGULAR_MEMBER: "General member" };
export const labelOf = (value: string): string => LABEL_OVERRIDES[value] ?? value.charAt(0) + value.slice(1).toLowerCase().replace(/_/g, " ");
export const optionsOf = (values: readonly string[]) => values.map((v) => ({ value: v, label: labelOf(v) }));

/** Every form key a definition produces: used to place the server's error messages next to the right inputs. */
export function knownKeys(fields: FieldDef[]): string[] {
  return fields.flatMap((f) => (f.kind === "localized" || f.kind === "list" ? [keysOf(f.name).en, keysOf(f.name).bn] : [f.name]));
}

const isFilled = (f: FieldDef, v: Values): boolean => {
  if (f.kind === "localized" || f.kind === "list") return str(v[keysOf(f.name).en]).trim() !== "" || str(v[keysOf(f.name).bn]).trim() !== "";
  if (f.kind === "image") return v[f.name] != null;
  if (f.kind === "images") return Array.isArray(v[f.name]) && (v[f.name] as unknown[]).length > 0;
  if (f.kind === "checkbox") return false;
  return str(v[f.name]).trim() !== "";
};
const firstKey = (f: FieldDef) => (f.kind === "localized" || f.kind === "list" ? keysOf(f.name).en : f.name);

// ------------------------------------------------------------------ values
export function defaultValues(fields: FieldDef[], overrides: Values = {}): Values {
  const out: Values = {};
  for (const f of fields) {
    if (f.kind === "localized" || f.kind === "list") { out[keysOf(f.name).en] = ""; out[keysOf(f.name).bn] = ""; }
    else if (f.kind === "checkbox") out[f.name] = false;
    else if (f.kind === "image") out[f.name] = null;
    else if (f.kind === "images") out[f.name] = [];
    else out[f.name] = "";
  }
  return { ...out, ...overrides };
}

/** The server's copy of an item, as form values. */
export function valuesFromRecord(fields: FieldDef[], record: Record<string, unknown>): Values {
  const out: Values = {};
  for (const f of fields) {
    const raw = getPath(record, f.name);
    switch (f.kind) {
      case "localized": {
        const l = (raw ?? {}) as { en?: string; bn?: string };
        out[keysOf(f.name).en] = l.en ?? ""; out[keysOf(f.name).bn] = l.bn ?? "";
        break;
      }
      case "list": {
        const l = (raw ?? {}) as { en?: string[]; bn?: string[] };
        out[keysOf(f.name).en] = (l.en ?? []).join("\n"); out[keysOf(f.name).bn] = (l.bn ?? []).join("\n");
        break;
      }
      case "number": out[f.name] = typeof raw === "number" ? String(raw) : ""; break;
      case "date": out[f.name] = typeof raw === "string" ? raw.slice(0, 10) : ""; break;
      case "datetime": out[f.name] = typeof raw === "string" ? toDhakaLocal(raw) : ""; break;
      case "checkbox": out[f.name] = raw === true; break;
      case "image": out[f.name] = raw && typeof raw === "object" ? { ...(raw as ImageRef) } : null; break;
      case "images": out[f.name] = Array.isArray(raw) ? (raw as ImageRef[]).map((i) => ({ ...i })) : []; break;
      default: out[f.name] = raw === null || raw === undefined ? "" : String(raw);
    }
  }
  return out;
}

// ------------------------------------------------------------------ validation
export function validateValues(fields: FieldDef[], v: Values, mode: Mode, cross?: (v: Values) => FormErrors, original?: Values): FormErrors {
  const e: FormErrors = {};
  for (const f of fields) {
    if (f.createOnly && mode === "update") continue;
    const req = f.required === true;
    switch (f.kind) {
      case "localized": {
        const k = keysOf(f.name);
        checkText(e, k.en, str(v[k.en]), `${f.label} (English)`, f.min, f.max, req);
        checkText(e, k.bn, str(v[k.bn]), `${f.label} (Bangla)`, 0, f.max, false);
        if (!str(v[k.en]).trim() && str(v[k.bn]).trim() && !e[k.en]) e[k.en] = `${f.label} needs an English version too.`;
        break;
      }
      case "list": {
        const k = keysOf(f.name);
        for (const [key, lang] of [[k.en, "English"], [k.bn, "Bangla"]] as const) {
          const items = splitLines(str(v[key]));
          if (items.length > f.maxItems) e[key] = `${f.label} (${lang}): use at most ${f.maxItems} lines.`;
          else if (items.some((l) => l.length > f.maxLen)) e[key] = `${f.label} (${lang}): each line may be at most ${f.maxLen} characters.`;
          else if (items.some((l) => HTML_TAG.test(l))) e[key] = `${f.label} (${lang}) must be plain text: please remove any HTML tags.`;
        }
        if (!e[k.en] && splitLines(str(v[k.en])).length === 0 && splitLines(str(v[k.bn])).length > 0) e[k.en] = `${f.label} needs an English version too.`;
        break;
      }
      case "text": {
        const s = str(v[f.name]).trim();
        if (!s) { if (req) e[f.name] = `${f.label} is required.`; break; }
        if (f.min && s.length < f.min) e[f.name] = `${f.label} must be at least ${f.min} characters.`;
        else if (s.length > f.max) e[f.name] = `${f.label} must be at most ${f.max} characters.`;
        else if (HTML_TAG.test(s)) e[f.name] = `${f.label} must be plain text: please remove any HTML tags.`;
        else { const msg = f.check?.(s); if (msg) e[f.name] = msg; }
        break;
      }
      case "number": {
        const s = str(v[f.name]).trim();
        if (!s) { if (req) e[f.name] = `${f.label} is required.`; break; }
        if (!/^\d+$/.test(s)) e[f.name] = `${f.label} must be a whole number.`;
        else if (Number(s) < f.min || Number(s) > f.max) e[f.name] = `${f.label} must be between ${f.min} and ${f.max}.`;
        break;
      }
      case "date": {
        const s = str(v[f.name]).trim();
        if (!s) { if (req) e[f.name] = `${f.label} is required.`; break; }
        if (!DATE.test(s) || Number.isNaN(Date.parse(`${s}T00:00:00Z`))) e[f.name] = `${f.label}: enter a valid date.`;
        break;
      }
      case "datetime": {
        const s = str(v[f.name]).trim();
        if (!s) { if (req) e[f.name] = `${f.label} is required.`; break; }
        if (!DATETIME.test(s) || Number.isNaN(Date.parse(fromDhakaLocal(s)))) e[f.name] = `${f.label}: enter a valid date and time.`;
        break;
      }
      case "select": {
        if (req && !str(v[f.name])) e[f.name] = `Please choose ${f.label.toLowerCase()}.`;
        break;
      }
      case "images": {
        if (Array.isArray(v[f.name]) && (v[f.name] as unknown[]).length > f.max) e[f.name] = `Use at most ${f.max} pictures.`;
        break;
      }
      default: break;
    }
  }
  // a server rule: these fields can be changed once saved, but not emptied
  if (original && mode === "update") {
    for (const f of fields) if (f.keep && isFilled(f, original) && !isFilled(f, v) && !e[firstKey(f)]) e[firstKey(f)] = `${f.label} can be changed but not removed once it has been saved.`;
  }
  for (const [k, m] of Object.entries(cross?.(v) ?? {})) if (!e[k]) e[k] = m;
  return e;
}

// ------------------------------------------------------------------ payload
/**
 * Creating sends only what was filled in. Updating also sends null / empty lists / empty arrays for things the server
 * can clear, so that removing a value in the form really removes it.
 */
export function buildPayload(fields: FieldDef[], v: Values, mode: Mode): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  const groups = new Map<string, Record<string, unknown>>();
  for (const f of fields) { const dot = f.name.indexOf("."); if (dot > 0 && !(f.createOnly && mode === "update")) groups.set(f.name.slice(0, dot), {}); }
  const put = (name: string, value: unknown) => {
    const dot = name.indexOf(".");
    if (dot === -1) out[name] = value;
    else (groups.get(name.slice(0, dot)) as Record<string, unknown>)[name.slice(dot + 1)] = value;
  };
  const clear = (f: FieldDef) => { if (mode === "update" && f.nullable) put(f.name, null); };

  for (const f of fields) {
    if (f.createOnly && mode === "update") continue;
    switch (f.kind) {
      case "localized": {
        const k = keysOf(f.name);
        const en = str(v[k.en]).trim(); const bn = str(v[k.bn]).trim();
        if (!en && !bn) { clear(f); break; }
        put(f.name, bn ? { en, bn } : { en });
        break;
      }
      case "list": {
        const k = keysOf(f.name);
        const en = splitLines(str(v[k.en])); const bn = splitLines(str(v[k.bn]));
        if (en.length === 0) { if (mode === "update") put(f.name, { en: [] }); break; }
        put(f.name, bn.length > 0 ? { en, bn } : { en });
        break;
      }
      case "number": {
        const s = str(v[f.name]).trim();
        if (!s) { clear(f); break; }
        put(f.name, Number(s));
        break;
      }
      case "datetime": {
        const s = str(v[f.name]).trim();
        if (!s) { clear(f); break; }
        put(f.name, fromDhakaLocal(s));
        break;
      }
      case "checkbox": put(f.name, v[f.name] === true); break;
      case "image": {
        const ref = imageRef((v[f.name] as UploadedImage | null) ?? null);
        if (ref) put(f.name, ref); else if (mode === "update") put(f.name, null);
        break;
      }
      case "images": {
        const list = (Array.isArray(v[f.name]) ? (v[f.name] as UploadedImage[]) : []).map((i) => imageRef(i) as ImageRef);
        if (list.length > 0 || mode === "update") put(f.name, list);
        break;
      }
      default: { // text, date, select: a plain string
        const s = str(v[f.name]).trim();
        if (!s) { clear(f); break; }
        put(f.name, f.kind === "text" && f.name === "slug" ? s.toLowerCase() : s);
      }
    }
  }
  for (const [head, obj] of groups) if (mode === "update" || Object.keys(obj).length > 0) out[head] = obj;
  return out;
}
