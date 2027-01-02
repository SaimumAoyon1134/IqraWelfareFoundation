import type { AuditEntry } from "@/types/api";

export interface AuditSentence {
  /** Who did it: an email, or "System" / "A donor" when no administrator was involved */
  actor: string;
  /** Predicate, e.g. "published a news item" */
  text: string;
  /** Security-relevant events are highlighted */
  tone: "normal" | "warning";
}

const NOUN: Record<string, string> = {
  news: "a news item", blogs: "a blog article", "blog-categories": "a blog category", events: "an event", activities: "an activity", projects: "a project", notices: "a notice",
  members: "a team member", history: "a history milestone", gallery: "a gallery photo", videos: "a video", campaigns: "a donation campaign",
};

/** Turns an audit-log entry into a sentence a non-technical administrator can read. */
export function describeAudit(e: AuditEntry): AuditSentence {
  const meta = e.metadata ?? {};
  const noun = NOUN[String(meta.resource ?? "")] ?? "an item";
  const mk = (text: string, tone: AuditSentence["tone"] = "normal", actor = e.actorEmail ?? "System"): AuditSentence => ({ actor, text, tone });

  switch (e.action) {
    case "CONTENT_CREATED": return mk(`created ${noun}`);
    case "CONTENT_UPDATED": return mk(`edited ${noun}`);
    case "CONTENT_DELETED": return mk(`deleted ${noun}`);
    case "CONTENT_STATUS_CHANGED":
      switch (String(meta.action ?? "")) {
        case "submit": return mk(`submitted ${noun} for review`);
        case "reject": return mk(`sent ${noun} back for changes`);
        case "publish": return mk(`published ${noun}`);
        case "unpublish": return mk(`unpublished ${noun}`);
        case "schedule": return mk(`scheduled ${noun}`);
        case "feature": return mk(`featured ${noun}`);
        case "unfeature": return mk(`stopped featuring ${noun}`);
        case "archive": return mk(`archived ${noun}`);
        default: return mk(`changed the status of ${noun}`);
      }
    case "LOGIN_SUCCESS": return mk("signed in");
    case "LOGIN_DENIED": return mk("was refused sign-in", "warning");
    case "LOGOUT": return mk("signed out everywhere");
    case "PERMISSION_DENIED": return mk("tried something their role does not allow", "warning");
    case "USER_CREATED": return mk("added an administrator");
    case "USER_UPDATED": return mk("changed an administrator's details");
    case "USER_ACTIVATED": return mk("re-activated an administrator account");
    case "USER_DEACTIVATED": return mk("deactivated an administrator account");
    case "SESSIONS_REVOKED": return mk("signed an administrator out everywhere");
    case "CONTACT_MESSAGE_UPDATED": return mk("updated a contact message");
    case "CONTACT_MESSAGE_DELETED": return mk("deleted contact messages");
    case "DONATION_CHECKOUT_CREATED": return mk("started a payment", "normal", e.actorEmail ?? "A donor");
    case "DONATION_VERIFIED": return mk("confirmed a donation", "normal", e.actorEmail ?? "Payment gateway");
    case "DONATION_FAILED": return mk("marked a payment as not completed", "warning");
    case "DONATION_GATEWAY_MISMATCH": return mk("flagged a payment that did not match the gateway's record", "warning");
    case "DONATION_EXPORTED": return mk("exported donation records");
    case "DONATIONS_EXPIRED": return mk("closed unpaid checkouts");
    case "MEMBERSHIP_APPROVED": return mk("approved a membership");
    case "MEMBERSHIP_REJECTED": return mk("rejected a membership application");
    case "MEMBERSHIP_EMAIL_SENT": return mk("sent a membership email");
    case "MEMBERSHIP_EMAIL_FAILED": return mk("could not send a membership email", "warning");
    case "MEMBERSHIP_NID_VIEWED": return mk("viewed an applicant's NID number");
    case "MEMBERSHIP_RECEIPT_VIEWED": return mk("downloaded a membership receipt");
    case "MEMBERSHIP_LISTING_CHANGED": return mk("changed whether a member is publicly listed");
    case "MEMBERSHIP_SIGNATURE_CHANGED": return mk("changed a receipt signature");
    case "MEMBERSHIPS_PURGED": return mk("deleted old rejected applications");
    case "PAYMENT_CHANNEL_CREATED": return mk("added a payment channel");
    case "PAYMENT_CHANNEL_UPDATED": return mk("changed a payment channel");
    case "PAYMENT_CHANNEL_VERIFIED": return mk("verified a payment channel");
    case "PAYMENT_CHANNEL_UNVERIFIED": return mk("withdrew verification of a payment channel");
    default: return mk(e.action.toLowerCase().replace(/_/g, " "));
  }
}
