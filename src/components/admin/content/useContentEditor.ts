import { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/components/admin/Toast";
import { ApiError } from "@/services/api";
import { contentApi } from "@/services/adminContentService";
import type { ContentAction } from "@/types/admin";
import { mapServerErrors, type FormErrors } from "./forms";

export type Busy = "save" | "publish" | "unpublish" | "archive" | "reject" | "delete" | null;
type Mode = "create" | "update";

export interface EditorConfig<TForm, TRecord extends { id: string }> {
  resource: string;
  adminPath: string;
  /** "news item": used in messages */
  singular: string;
  initialForm: TForm;
  record: TRecord | null;
  fromRecord: (r: TRecord) => TForm;
  validate: (f: TForm, mode: Mode) => FormErrors;
  toPayload: (f: TForm, mode: Mode) => Record<string, unknown>;
  knownFields: string[];
  aliases?: Record<string, string>;
  /** What to say after publishing, when "it is now live" does not always fit (a scheduled article) */
  publishedText?: (r: TRecord) => string;
}

/**
 * Everything an editing screen needs besides its fields: the form, validation, saving, publishing, status changes,
 * deleting, server errors mapped onto inputs, and the "unsaved changes" warning.
 */
export function useContentEditor<TForm, TRecord extends { id: string }>(cfg: EditorConfig<TForm, TRecord>) {
  const api = useMemo(() => contentApi<TRecord>(cfg.resource), [cfg.resource]);
  const navigate = useNavigate();
  const toast = useToast();

  const [form, setForm] = useState<TForm>(cfg.initialForm);
  const [record, setRecord] = useState<TRecord | null>(cfg.record);
  const [baseline, setBaseline] = useState(() => JSON.stringify(cfg.initialForm));
  const [errors, setErrors] = useState<FormErrors>({});
  const [general, setGeneral] = useState<string[]>([]);
  const [busy, setBusy] = useState<Busy>(null);

  const dirty = JSON.stringify(form) !== baseline;
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => { e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  const set = useCallback(<K extends keyof TForm>(key: K, value: TForm[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    setErrors((e) => {
      if (!((key as string) in e)) return e;
      const next = { ...e };
      delete next[key as string];
      return next;
    });
  }, []);

  /** Show what the server rejected next to the right inputs; anything else in a banner. */
  const showServerError = useCallback((err: unknown) => {
    if (err instanceof ApiError && err.errors.length > 0) {
      const { fields, general: rest } = mapServerErrors(err.errors, cfg.knownFields, cfg.aliases);
      setErrors((e) => ({ ...e, ...fields }));
      setGeneral(rest);
      toast.error("Some details need fixing. See the messages in the form.");
      return;
    }
    const message = err instanceof ApiError ? err.message : "Something went wrong. Please try again.";
    setGeneral([message]);
    toast.error(message);
  }, [cfg.knownFields, cfg.aliases, toast]);

  /** After a successful save the server's copy is the truth: reset the form to it. */
  const adopt = useCallback((saved: TRecord) => {
    const next = cfg.fromRecord(saved);
    setRecord(saved);
    setForm(next);
    setBaseline(JSON.stringify(next));
    setErrors({});
    setGeneral([]);
  }, [cfg]);

  const run = useCallback(async <T,>(kind: Exclude<Busy, null>, fn: () => Promise<T | null>): Promise<T | null> => {
    setBusy(kind);
    setGeneral([]);
    try {
      return await fn();
    } catch (err) {
      showServerError(err);
      return null;
    } finally {
      setBusy(null);
    }
  }, [showServerError]);

  /** Validate, then create or update. Returns the saved item, or null if something needs fixing. */
  const persist = useCallback(async (): Promise<TRecord | null> => {
    const mode: Mode = record ? "update" : "create";
    const problems = cfg.validate(form, mode);
    if (Object.keys(problems).length > 0) {
      setErrors(problems);
      toast.error("Please fix the highlighted fields.");
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus());
      return null;
    }
    return record ? api.update(record.id, cfg.toPayload(form, mode)) : api.create(cfg.toPayload(form, mode));
  }, [api, cfg, form, record, toast]);

  const goToSaved = useCallback((saved: TRecord) => {
    if (!record) navigate(`${cfg.adminPath}/${saved.id}`, { replace: true, state: { record: saved } });
  }, [cfg.adminPath, navigate, record]);

  const save = useCallback(() => run("save", async () => {
    const saved = await persist();
    if (!saved) return null;
    adopt(saved);
    toast.success(record ? "Changes saved." : "Saved as a draft.");
    goToSaved(saved);
    return saved;
  }), [run, persist, adopt, toast, record, goToSaved]);

  /** `options` is sent along with the publish step, for content types that accept a date. */
  const publish = useCallback((options?: object) => run("publish", async () => {
    const saved = await persist();
    if (!saved) return null;
    try {
      const live = await api.transition(saved.id, "publish", options);
      adopt(live);
      toast.success(cfg.publishedText?.(live) ?? "Published. It is now live on the website.");
      goToSaved(live);
      return live;
    } catch (err) {
      adopt(saved); // the content is safe as a draft
      showServerError(err);
      toast.error(`Saved as a draft, but it could not be published: ${err instanceof ApiError ? err.message : "please try again"}.`);
      goToSaved(saved);
      return null;
    }
  }), [run, persist, api, cfg, adopt, toast, goToSaved, showServerError]);

  /** Unpublish, archive or send back. Unsaved edits stay in the form (only the status changes). */
  const change = useCallback((action: Extract<ContentAction, "unpublish" | "archive" | "reject">) => run(action, async () => {
    if (!record) return null;
    const updated = await api.transition(record.id, action);
    setRecord(updated);
    toast.success(action === "unpublish" ? "Unpublished. It is a draft again." : action === "archive" ? "Archived." : "Sent back to draft.");
    return updated;
  }), [run, api, record, toast]);

  const remove = useCallback(() => run("delete", async () => {
    if (!record) return null;
    await api.remove(record.id);
    setBaseline(JSON.stringify(form)); // nothing left to protect: leave without a warning
    toast.success("Deleted.");
    navigate(cfg.adminPath);
    return record;
  }), [run, api, record, form, toast, navigate, cfg.adminPath]);

  /** Shows problems found by a check of the screen's own (e.g. "not ready to publish") and moves to the first one. */
  const report = useCallback((problems: FormErrors, message: string) => {
    setErrors(problems);
    toast.error(message);
    requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()));
  }, [toast]);

  return { form, set, record, setRecord, errors, general, busy, dirty, save, publish, change, remove, report };
}
