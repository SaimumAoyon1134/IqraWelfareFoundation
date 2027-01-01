import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Eye, ExternalLink, Save } from "lucide-react";
import { Button } from "@/components/common";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { StatusPill } from "@/components/admin/dashboard/Panel";
import { useAuth } from "@/hooks/useAuth";
import type { PublishStatus } from "@/types/api";
import { cn } from "@/utils/cn";
import { timeAgo } from "@/utils/time";
import { allowedActions } from "./forms";
import type { Busy } from "./useContentEditor";

interface Props {
  heading: string;
  listPath: string;
  listLabel: string;
  singular: string;
  perms: { publish: string; delete: string };
  status: PublishStatus | null;
  updatedAt?: string | undefined;
  publishedAt?: string | undefined;
  publicUrl?: string | null;
  busy: Busy;
  dirty: boolean;
  general: string[];
  onSave: () => void;
  onPublish: () => void;
  onChange: (a: "unpublish" | "archive" | "reject") => void;
  onDelete: () => void;
  /** Omit for content types that have no preview */
  onPreview?: (() => void) | undefined;
  /** Room for a second column of settings */
  wide?: boolean;
  /** Replaces the usual status pill, e.g. "Scheduled" */
  statusLabel?: ReactNode;
  /** Replaces "Publish now", e.g. "Schedule" */
  publishLabel?: string;
  children: ReactNode;
}

type Pending = "unpublish" | "archive" | "delete" | "leave" | null;

/** Title bar, error banner and the action bar shared by every editing screen. */
export function EditorFrame(p: Props) {
  const { can } = useAuth();
  const navigate = useNavigate();
  const [ask, setAsk] = useState<Pending>(null);
  const isNew = p.status === null;
  const status: PublishStatus = p.status ?? "DRAFT";
  const mayPublish = can(p.perms.publish);
  const allowed = allowedActions(status).filter((a) => (a === "delete" ? can(p.perms.delete) : mayPublish));
  const working = p.busy !== null;

  const leave = () => { if (p.dirty) setAsk("leave"); else navigate(p.listPath); };
  const saveLabel = isNew ? "Save as draft" : status === "PUBLISHED" || status === "ARCHIVED" ? "Save changes" : "Save draft";

  return (
    <div className={cn("mx-auto pb-24", p.wide ? "max-w-7xl" : "max-w-4xl")}>
      <button type="button" onClick={leave} className="mb-4 inline-flex items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline">
        <ArrowLeft aria-hidden className="h-4 w-4" /> Back to {p.listLabel}
      </button>

      <div className="mb-6 flex flex-wrap items-center gap-3">
        <h2 className="min-w-0 flex-1 truncate font-display text-2xl font-semibold text-forest">{p.heading}</h2>
        {!isNew && (p.statusLabel ?? <StatusPill status={status} />)}
        {p.publicUrl && <a href={p.publicUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-forest underline underline-offset-4">View on website <ExternalLink aria-hidden className="h-4 w-4" /></a>}
      </div>
      {(p.updatedAt || p.publishedAt) && (
        <p className="-mt-4 mb-6 text-sm text-ink/70">
          {p.publishedAt ? `Published ${timeAgo(p.publishedAt)}` : ""}{p.publishedAt && p.updatedAt ? " · " : ""}{p.updatedAt ? `Last saved ${timeAgo(p.updatedAt)}` : ""}
        </p>
      )}

      {p.general.length > 0 && (
        <div role="alert" className="mb-6 rounded-xl bg-red-50 p-4 text-red-900">
          <p className="font-semibold">This could not be completed:</p>
          <ul className="mt-1 list-disc pl-5">{p.general.map((m) => <li key={m}>{m}</li>)}</ul>
        </div>
      )}

      {p.children}

      <div className="sticky bottom-0 z-20 -mx-4 mt-8 border-t border-forest/15 bg-white/95 px-4 py-3 backdrop-blur sm:-mx-6 sm:px-6 lg:-mx-10 lg:px-10">
        <div className={cn("mx-auto flex flex-wrap items-center gap-2", p.wide ? "max-w-7xl" : "max-w-4xl")}>
          <Button onClick={p.onSave} disabled={working} leftIcon={<Save aria-hidden className="h-4 w-4" />}>{p.busy === "save" ? "Saving" : saveLabel}</Button>
          {p.onPreview && <Button variant="outline" onClick={p.onPreview} disabled={working} leftIcon={<Eye aria-hidden className="h-4 w-4" />}>Preview</Button>}
          {(isNew ? mayPublish : allowed.includes("publish")) && (
            <Button variant="gold" onClick={p.onPublish} disabled={working}>{p.busy === "publish" ? "Publishing" : p.publishLabel ?? (status === "ARCHIVED" ? "Publish again" : "Publish now")}</Button>
          )}
          <span className="flex-1" />
          {p.dirty && <span className="text-sm font-medium text-ink/70" role="status">Unsaved changes</span>}
          {!isNew && allowed.includes("reject") && <Button variant="outline" onClick={() => p.onChange("reject")} disabled={working}>Send back to draft</Button>}
          {!isNew && allowed.includes("unpublish") && <Button variant="outline" onClick={() => setAsk("unpublish")} disabled={working}>Unpublish</Button>}
          {!isNew && allowed.includes("archive") && <Button variant="outline" onClick={() => setAsk("archive")} disabled={working}>Archive</Button>}
          {!isNew && allowed.includes("delete") && <Button variant="outline-danger" onClick={() => setAsk("delete")} disabled={working}>Delete</Button>}
        </div>
      </div>

      <ConfirmDialog
        open={ask !== null}
        title={ask === "unpublish" ? "Unpublish this item?" : ask === "archive" ? "Archive this item?" : ask === "delete" ? "Delete this item?" : "Leave without saving?"}
        confirmLabel={ask === "unpublish" ? "Unpublish" : ask === "archive" ? "Archive" : ask === "delete" ? "Delete permanently" : "Leave without saving"}
        danger={ask !== "unpublish"}
        busy={working}
        onCancel={() => setAsk(null)}
        onConfirm={async () => {
          const a = ask;
          setAsk(null);
          if (a === "leave") navigate(p.listPath);
          else if (a === "delete") p.onDelete();
          else if (a === "unpublish" || a === "archive") p.onChange(a);
        }}
      >
        {ask === "unpublish" && <p>This {p.singular} will disappear from the website and go back to a draft. Your unsaved edits, if any, stay in the form.</p>}
        {ask === "archive" && <p>This {p.singular} will no longer be shown on the website. It stays in the list, and you can publish it again later.</p>}
        {ask === "delete" && <p>This {p.singular} and its uploaded files will be deleted for good. This cannot be undone.</p>}
        {ask === "leave" && <p>You have changes that are not saved. If you leave now they will be lost.</p>}
      </ConfirmDialog>

    </div>
  );
}
