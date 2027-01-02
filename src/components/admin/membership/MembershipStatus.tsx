import type { ApplicationStatus, EmailStatus } from "@/types/membership";
import { cn } from "@/utils/cn";

const GOOD = "bg-emerald/12 text-forest ring-emerald/30", WAIT = "bg-gold-soft text-gold-deep ring-gold/40", BAD = "bg-red-50 text-red-800 ring-red-700/25", QUIET = "bg-white text-ink/75 ring-ink/20";
const Pill = ({ cls, children }: { cls: string; children: string }) => <span className={cn("inline-flex shrink-0 items-center whitespace-nowrap rounded-lg px-2 py-0.5 text-xs font-semibold ring-1 ring-inset", cls)}>{children}</span>;

const STATUS: Record<ApplicationStatus, [string, string]> = { PENDING: ["Pending", WAIT], APPROVED: ["Approved", GOOD], REJECTED: ["Rejected", BAD] };
export const ApplicationPill = ({ status }: { status: ApplicationStatus }) => <Pill cls={STATUS[status][1]}>{STATUS[status][0]}</Pill>;

const EMAIL: Record<EmailStatus, [string, string]> = { NOT_SENT: ["Email not sent", QUIET], SENDING: ["Sending email", WAIT], SENT: ["Email sent", GOOD], FAILED: ["Email failed", BAD] };
export const EmailPill = ({ status }: { status: EmailStatus }) => <Pill cls={EMAIL[status][1]}>{EMAIL[status][0]}</Pill>;

/** What to do about it, in words an administrator can act on. */
export const EMAIL_PROBLEM: Record<string, string> = {
  NOT_CONFIGURED: "Email is not set up on the server yet. Add the SMTP settings, then send again.",
  SIGN_IN_REFUSED: "Gmail refused the foundation's sign-in. Check the App Password in the server settings, then send again.",
  UNREACHABLE: "The mail server did not answer. Wait a few minutes, then send again.",
  ADDRESS_REFUSED: "The mail server refused this email address. Check it with the applicant by phone.",
  RECEIPT_FAILED: "The PDF receipt could not be created, so nothing was sent. Send again, and report it if it keeps failing.",
  UNKNOWN: "The email could not be sent. Please send it again.",
};
