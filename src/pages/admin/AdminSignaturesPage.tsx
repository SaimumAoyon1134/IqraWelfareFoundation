import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft, Trash2, Upload } from "lucide-react";
import { Button } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { Panel, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { useAsync } from "@/hooks/useAsync";
import { ApiError } from "@/services/api";
import { membershipAdminService } from "@/services/membershipService";
import type { Signature } from "@/types/membership";

const MAX_BYTES = 500 * 1024;

function Body() {
  const toast = useToast();
  const loaded = useAsync(() => membershipAdminService.signatures(), []);
  const [changed, setChanged] = useState<Signature[] | null>(null);
  const [busy, setBusy] = useState(false);
  const [remove, setRemove] = useState<Signature | null>(null);
  const list = changed ?? loaded.data;

  const run = async (work: () => Promise<Signature[]>, done: string) => {
    setBusy(true);
    try { setChanged(await work()); toast.success(done); } catch (err) { toast.error(err instanceof ApiError ? err.message : "That did not work. Please try again."); } finally { setBusy(false); setRemove(null); }
  };
  const upload = (s: Signature, file: File | undefined) => {
    if (!file) return;
    if (!["image/png", "image/jpeg"].includes(file.type)) return toast.error("Choose a PNG or JPEG picture.");
    if (file.size > MAX_BYTES) return toast.error("This picture is larger than 500 KB. Crop it to the signature and try again.");
    void run(() => membershipAdminService.uploadSignature(s.role, file), "Signature saved. New receipts will show it.");
  };

  if (loaded.error) return <PanelError message={loaded.error} onRetry={loaded.retry} />;
  if (!list) return <PanelSkeleton rows={4} />;
  return (
    <div className="space-y-5">
      <p className="max-w-3xl text-ink/80">These appear on every membership receipt. Upload only the real signature, with that person&apos;s permission. Until then the receipt shows an empty line to sign on. A PNG with a clear background looks best.</p>
      <div className="grid gap-5 lg:grid-cols-2">
        {list.map((s) => (
          <Panel key={s.role} id={`signature-${s.role}`} title={s.title}>
            <p className="text-ink/80">{s.name}</p>
            <div className="mt-4 grid h-36 place-items-center rounded-xl border border-dashed border-forest/25 bg-white p-4">
              {s.image ? <img src={s.image} alt={`Signature of ${s.name}`} className="max-h-28 max-w-full object-contain" /> : <p className="text-ink/70">No signature uploaded</p>}
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <label className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-xl border border-forest/35 px-4 text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-gold">
                <Upload aria-hidden className="h-4 w-4" />{s.image ? "Replace picture" : "Upload picture"}<span className="sr-only"> for {s.title}</span>
                <input type="file" accept="image/png,image/jpeg" disabled={busy} className="sr-only" onChange={(e) => { upload(s, e.target.files?.[0]); e.target.value = ""; }} />
              </label>
              {s.image && <Button size="sm" variant="outline-danger" disabled={busy} onClick={() => setRemove(s)} leftIcon={<Trash2 aria-hidden className="h-4 w-4" />}>Remove</Button>}
            </div>
          </Panel>
        ))}
      </div>
      {remove && <ConfirmDialog open title="Remove this signature?" confirmLabel="Remove" busy={busy} onCancel={() => setRemove(null)} onConfirm={() => void run(() => membershipAdminService.removeSignature(remove.role), "Signature removed.")}>New receipts will show an empty line for the {remove.title}. Receipts already sent do not change.</ConfirmDialog>}
    </div>
  );
}

export default function AdminSignaturesPage() {
  return (
    <>
      <Seo title="Receipt signatures" noIndex path="/admin/memberships/signatures" />
      <RequireAuth permission="memberships:settings">
        <AdminShell title="Receipt signatures">
          <Link to="/admin/memberships" className="mb-5 inline-flex items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="h-4 w-4" />All applications</Link>
          <Body />
        </AdminShell>
      </RequireAuth>
    </>
  );
}
