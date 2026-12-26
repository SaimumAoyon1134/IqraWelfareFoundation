/** What can go wrong while signing an administrator in, in terms the UI understands. */
export type AuthErrorCode =
  | "invalid_credentials" | "too_many_requests" | "invalid_code" | "invalid_phone" | "email_not_verified"
  | "captcha_failed" | "google_required" | "popup_closed" | "popup_blocked" | "account_conflict" | "network" | "not_configured" | "unknown";

/** Maps Firebase error codes. Wrong password and unknown user are deliberately the same answer (no account enumeration). */
export function mapFirebaseError(code: unknown): AuthErrorCode {
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
    case "auth/invalid-email":
    case "auth/missing-password":
      return "invalid_credentials";
    case "auth/too-many-requests":
      return "too_many_requests";
    case "auth/invalid-verification-code":
    case "auth/code-expired":
    case "auth/missing-verification-code":
      return "invalid_code";
    case "auth/invalid-phone-number":
    case "auth/missing-phone-number":
      return "invalid_phone";
    case "auth/unverified-email":
      return "email_not_verified";
    case "auth/captcha-check-failed":
    case "auth/quota-exceeded":
      return "captcha_failed";
    case "auth/popup-closed-by-user":
    case "auth/cancelled-popup-request":
      return "popup_closed";
    case "auth/popup-blocked":
      return "popup_blocked";
    case "auth/account-exists-with-different-credential":
      return "account_conflict";
    case "auth/network-request-failed":
      return "network";
    case "app/not-configured":
      return "not_configured";
    default:
      return "unknown";
  }
}

export const AUTH_MESSAGES: Record<AuthErrorCode, string> = {
  invalid_credentials: "The email or password is incorrect.",
  too_many_requests: "Too many attempts. Please wait a few minutes and try again.",
  invalid_code: "That code is not correct or has expired. Check it and try again.",
  invalid_phone: "Enter a Bangladeshi mobile number, for example 01712345678.",
  email_not_verified: "Please verify your email address first.",
  captcha_failed: "The security check failed. Please try again in a moment.",
  google_required: "Administrators sign in with Google. Press \"Continue with Google\" and choose the foundation's account.",
  popup_closed: "Sign-in with Google was cancelled. Press the button to try again.",
  popup_blocked: "Your browser blocked the Google sign-in window. Allow pop-ups for this site and try again.",
  account_conflict: "This email already has a password sign-in. Use your email and password instead, or ask a super administrator for help.",
  network: "Could not reach the server. Check your connection and try again.",
  not_configured: "Admin sign-in is not configured on this site.",
  unknown: "Something went wrong. Please try again.",
};

/**
 * "01712345678", "8801712345678", "+88 01712-345678" -> "+8801712345678". Anything else -> null.
 * SMS codes are only sent to Bangladeshi mobile numbers.
 */
export function toBangladeshE164(input: string): string | null {
  const digits = input.replace(/[\s-]/g, "");
  const normalised = digits.startsWith("+880") ? digits : digits.startsWith("880") ? `+${digits}` : digits.startsWith("0") ? `+880${digits.slice(1)}` : digits;
  return /^\+8801[3-9]\d{8}$/.test(normalised) ? normalised : null;
}
