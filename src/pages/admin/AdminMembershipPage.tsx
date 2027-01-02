import { useCallback, useEffect, useState, type ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft, Download, Eye, Mail, TriangleAlert } from "lucide-react";
import { Button, inputClass, Modal } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { AdminShell } from "@/components/admin/AdminShell";
import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { RequireAuth } from "@/components/admin/RequireAuth";
import { useToast } from "@/components/admin/Toast";
import { moment } from "@/components/admin/blog/BlogStatus";
import { Panel, PanelError, PanelSkeleton } from "@/components/admin/dashboard/Panel";
import { describeAudit } from "@/components/admin/dashboard/describeAudit";
import { ApplicationPill, EMAIL_PROBLEM, EmailPill } from "@/components/admin/membership/MembershipStatus";
import { useAsync } from "@/hooks/useAsync";
import { useAuth } from "@/hooks/useAuth";
import { ApiError } from "@/services/api";
import { membershipAdminService } from "@/services/membershipService";
import type { AuditEntry } from "@/types/api";
import type { ApplicationDetail } from "@/types/membership";
import { formatNumber } from "@/utils/format";

type Ask = "approve" | "reject" | "again" | "list" | "unlist";

function Facts({ rows }: { rows: [string, ReactNode][] }) {
  return (
    <dl className="divide-y divide-forest/10">
      {rows.map(([label, value]) => (
        <div key={label} className="grid gap-1 py-3 first:pt-0 last:pb-0 sm:grid-cols-[11rem_minmax(0,1fr)] sm:gap-4">
          <dt className="text-sm text-ink/70">{label}</dt>
          <dd className="font-medium text-ink wrap-anywhere">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function Nid({ id }: { id: string }) {
  const { can } = useAuth();
  const toast = useToast();
  const [value, setValue] = useState<string | null>(null);
  if (value) return <span className="tabular-nums">{value}</span>;
  if (!can("memberships:review")) return <>Provided</>;
  const show = async () => {
    try { setValue(await membershipAdminService.nid(id)); } catch { toast.error("The NID number could not be loaded. Please try again."); }
  };
  return <span className="flex flex-wrap items-center gap-3">Provided<Button size="sm" variant="outline" onClick={() => void show()} leftIcon={<Eye aria-hidden className="h-4 w-4" />}>Show</Button><span className="text-sm font-normal text-ink/70">Each view is recorded.</span></span>;
}

function Decision({ a, onDone }: { a: ApplicationDetail; onDone: (next: ApplicationDetail | null) => void }) {
  const { can } = useAuth();
  const toast = useToast();
  const [ask, setAsk] = useState<Ask | null>(null);
  const [busy, setBusy] = useState(false);
  const [verified, setVerified] = useState(false);
  const [reason, setReason] = useState("");
  const close = useCallback(() => { setAsk(null); setVerified(false); setReason(""); }, []);
  // The dialog must not close while the answer is on its way. Stable, because Modal moves the focus when it changes.
  const stay = useCallback(() => undefined, []);

  const run = async (work: () => Promise<ApplicationDetail>, done: string) => {
    setBusy(true);
    try {
      const next = await work();
      const mailed = ask === "list" || ask === "unlist" || next.emailStatus === "SENT";
      if (mailed) toast.success(done);
      else toast.error(ask === "approve" || ask === "reject" ? "The decision is saved, but the email was not delivered. See “Email” below." : "The email was not delivered.");
      onDone(next);
    } catch (err) {
      const e = err instanceof ApiError ? err : null;
      // "Sign in again" is explained by the bar at the top of the page
      toast.error(e?.code === "REAUTH_REQUIRED" ? "Nothing was changed. Please sign in again first." : e?.code === "NETWORK" ? "The server did not answer. Check the status below before trying again." : (e?.message ?? "That did not work. Please try again."));
      if (e?.status === 409 || e?.code === "NETWORK") onDone(null); // someone else may have decided it: show what is true now
    } finally {
      setBusy(false);
      close();
    }
  };

  const svc = membershipAdminService;
  if (!can("memberships:review")) return null;
  return (
    <>
      {a.status === "PENDING" && (
        <Panel id="decision-title" title="Decision">
          <p className="text-ink/80">Find transaction <strong className="font-mono text-ink">{a.transactionId}</strong> in the foundation&apos;s bKash messages. Check the amount and the sender before you decide.</p>
          <div className="mt-5 flex flex-wrap gap-3">
            <Button onClick={() => setAsk("approve")}>Approve membership</Button>
            <Button variant="outline-danger" onClick={() => setAsk("reject")}>Reject application</Button>
          </div>
        </Panel>
      )}
      {a.status !== "PENDING" && (
        <Panel id="email-title" title="Email">
          <div className="flex flex-wrap items-center gap-3">
            <EmailPill status={a.emailStatus} />
            {a.emailStatus === "SENT" && a.emailSentAt && <span className="text-sm text-ink/75">{moment(a.emailSentAt)}, to {a.email}</span>}
          </div>
          {a.emailStatus === "FAILED" && <p className="mt-3 text-ink/85">{EMAIL_PROBLEM[a.emailFailure ?? "UNKNOWN"] ?? EMAIL_PROBLEM.UNKNOWN}</p>}
          <div className="mt-4 flex flex-wrap gap-3">
            <Button
              size="sm" variant={a.emailStatus === "SENT" ? "outline" : "primary"} disabled={busy} leftIcon={<Mail aria-hidden className="h-4 w-4" />}
              onClick={() => (a.emailStatus === "SENT" ? setAsk("again") : void run(() => svc.resendEmail(a.id, false), "Email sent."))}
            >{busy && !ask ? "Sending" : a.emailStatus === "SENT" ? "Send again" : "Send the email"}</Button>
          </div>
        </Panel>
      )}
      {a.status === "APPROVED" && (
        <Panel id="listing-title" title="Public members directory">
          <p className="text-ink/80">{a.publicListingConsent ? "This member agreed to be listed. Their name, membership ID and joining date are public." : "This member is not listed publicly."}</p>
          <Button className="mt-4" size="sm" variant="outline" onClick={() => setAsk(a.publicListingConsent ? "unlist" : "list")}>{a.publicListingConsent ? "Remove from the public list" : "Add to the public list"}</Button>
        </Panel>
      )}

      <Modal open={ask === "approve"} onClose={busy ? stay : close} title="Approve this membership?">
        <div className="space-y-5">
          <p className="text-ink/85"><strong>{a.fullName}</strong> will receive a permanent membership ID, and an email with the official receipt. An approval cannot be undone.</p>
          <p className="rounded-xl bg-mist px-4 py-3">TrxID <strong className="font-mono">{a.transactionId}</strong> · BDT {formatNumber(a.paymentAmount, "en")}</p>
          <label className="flex cursor-pointer items-start gap-3">
            <input type="checkbox" checked={verified} disabled={busy} onChange={(e) => setVerified(e.target.checked)} className="mt-1 h-5 w-5 shrink-0 accent-forest" />
            <span>I have manually verified the submitted bKash transaction against the actual payment record.</span>
          </label>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" disabled={busy} onClick={close}>Cancel</Button>
            <Button disabled={!verified || busy} onClick={() => void run(() => svc.approve(a.id), "Membership approved. The receipt was emailed.")}>{busy ? "Approving" : "Approve membership"}</Button>
          </div>
        </div>
      </Modal>
      <Modal open={ask === "reject"} onClose={busy ? stay : close} title="Reject this application?">
        <div className="space-y-5">
          <p className="text-ink/85">{a.fullName} will be told by email that the application could not be approved. Your reason is kept here and is not sent.</p>
          <div>
            <label htmlFor="reject-reason" className="mb-2 block font-semibold text-forest">Reason</label>
            <textarea id="reject-reason" rows={3} maxLength={500} value={reason} disabled={busy} onChange={(e) => setReason(e.target.value)} className={inputClass} />
          </div>
          <div className="flex flex-wrap justify-end gap-3">
            <Button variant="outline" disabled={busy} onClick={close}>Cancel</Button>
            <Button variant="danger" disabled={reason.trim().length < 3 || busy} onClick={() => void run(() => svc.reject(a.id, reason.trim()), "Application rejected. The applicant was told by email.")}>{busy ? "Rejecting" : "Reject application"}</Button>
          </div>
        </div>
      </Modal>
      {ask === "again" && <ConfirmDialog open title="Send the email again?" confirmLabel="Send again" danger={false} busy={busy} onCancel={close} onConfirm={() => void run(() => svc.resendEmail(a.id, true), "Email sent again.")}>This email was already delivered to {a.email}. Send it again only if they lost it.</ConfirmDialog>}
      {ask === "unlist" && <ConfirmDialog open title="Remove from the public list?" confirmLabel="Remove" danger={false} busy={busy} onCancel={close} onConfirm={() => void run(() => svc.setListing(a.id, false), "Removed from the public list.")}>{a.fullName} stays a member, but no longer appears on the website or in the PDF directory.</ConfirmDialog>}
      {ask === "list" && <ConfirmDialog open title="Add to the public list?" confirmLabel="The member agreed: add" danger={false} busy={busy} onCancel={close} onConfirm={() => void run(() => svc.setListing(a.id, true), "Added to the public list.")}>Only do this if {a.fullName} has clearly asked for it. Their name, membership ID and joining date become public.</ConfirmDialog>}
    </>
  );
}

function Body({ id }: { id: string }) {
  const toast = useToast();
  const loaded = useAsync(() => membershipAdminService.get(id), [id]);
  const [changed, setChanged] = useState<ApplicationDetail | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => setChanged(null), [loaded.data]);
  const a = changed ?? loaded.data;
  if (loaded.error) return <PanelError message={loaded.error} onRetry={loaded.retry} />;
  if (!a) return <PanelSkeleton rows={8} />;

  const receipt = async () => {
    setSaving(true);
    try { await membershipAdminService.downloadReceipt(a.id, a.membershipId ?? ""); } catch { toast.error("The receipt could not be downloaded. Please try again."); } finally { setSaving(false); }
  };
  const same = a.related.filter((r) => r.status !== "REJECTED").length > 0;
  return (
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
      <div className="min-w-0 space-y-5">
        <Panel
          id="applicant-title" title={a.fullName}
          action={<span className="flex flex-wrap items-center gap-3"><ApplicationPill status={a.status} />{a.status === "APPROVED" && <Button size="sm" variant="outline" disabled={saving} onClick={() => void receipt()} leftIcon={<Download aria-hidden className="h-4 w-4" />}>{saving ? "Preparing" : "Receipt PDF"}</Button>}</span>}
        >
          <Facts
            rows={[
              ...(a.membershipId ? [["Membership ID", <span key="m" className="tabular-nums text-forest">{a.membershipId}</span>] as [string, ReactNode]] : []),
              ["Mobile number", <a key="t" href={`tel:${a.mobileNumber}`} className="tabular-nums underline-offset-4 hover:underline">{a.mobileNumber}</a>],
              ["Email", a.email],
              ["NID number", a.hasNid ? <Nid key={a.id} id={a.id} /> : "Not provided"],
              ["Membership type", "General Member"],
              ["Payment", `BDT ${formatNumber(a.paymentAmount, "en")} by bKash`],
              ["Transaction ID", <span key="x" className="font-mono">{a.transactionId}</span>],
              ["Applied", moment(a.applicationDate)],
              ["Public listing", a.publicListingConsent ? "Agreed" : "Not agreed"],
              ...(a.approvalDate ? [["Approved", moment(a.approvalDate)] as [string, ReactNode]] : []),
              ...(a.rejectedAt ? [["Rejected", moment(a.rejectedAt)] as [string, ReactNode], ["Internal reason", a.rejectionReason] as [string, ReactNode]] : []),
            ]}
          />
        </Panel>
        {a.related.length > 0 && (
          <Panel id="related-title" title="Other applications with the same details">
            {a.status === "PENDING" && same && <p className="mb-4 flex gap-3 rounded-xl bg-gold-soft p-4"><TriangleAlert aria-hidden className="h-6 w-6 shrink-0 text-gold-deep" />The same mobile number or email was used before. Make sure this is a separate payment.</p>}
            <ul className="divide-y divide-forest/10">
              {a.related.map((r) => (
                <li key={r.id} className="flex flex-wrap items-center justify-between gap-2 py-3">
                  <Link to={`/admin/memberships/${r.id}`} className="font-semibold text-forest hover:underline">{r.fullName} <span className="font-mono text-sm font-normal text-ink/70">{r.transactionId}</span></Link>
                  <ApplicationPill status={r.status} />
                </li>
              ))}
            </ul>
          </Panel>
        )}
      </div>
      <div className="min-w-0 space-y-5">
        <Decision a={a} onDone={(next) => (next ? setChanged(next) : loaded.retry())} />
        <Panel id="history-title" title="History">
          <ul className="space-y-3 text-sm">
            {a.history.map((h, i) => (
              <li key={`${h.at}-${i}`}><p className="text-ink wrap-anywhere">{h.by ?? "System"} {describeAudit({ action: h.action, actorEmail: h.by, metadata: null } as unknown as AuditEntry).text}</p><p className="text-ink/70">{moment(h.at)}</p></li>
            ))}
            <li><p className="text-ink">Application received from the website</p><p className="text-ink/70">{moment(a.applicationDate)}</p></li>
          </ul>
        </Panel>
      </div>
    </div>
  );
}

export default function AdminMembershipPage() {
  const { id = "" } = useParams();
  return (
    <>
      <Seo title="Membership application" noIndex path="/admin/memberships" />
      <RequireAuth permission="memberships:read">
        <AdminShell title="Membership application">
          <Link to="/admin/memberships" className="mb-5 inline-flex items-center gap-2 font-semibold text-forest underline-offset-4 hover:underline"><ArrowLeft aria-hidden className="h-4 w-4" />All applications</Link>
          <Body key={id} id={id} />
        </AdminShell>
      </RequireAuth>
    </>
  );
}
