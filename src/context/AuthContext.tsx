import { createContext, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as adminAuth from "@/lib/adminAuth";
import { mapFirebaseError, toBangladeshE164, type AuthErrorCode } from "@/lib/authErrors";
import { apiEvents, ApiError, setTokenProvider } from "@/services/api";
import { authService } from "@/services/authService";
import type { AdminProfile } from "@/types/api";

/** The id of the (invisible) reCAPTCHA container the login page renders. Firebase requires one for SMS. */
export const RECAPTCHA_CONTAINER_ID = "recaptcha-container";

export type AuthStatus = "idle" | "loading" | "signedOut" | "signedIn";

/** What the login screen should show next. */
export type Step =
  | { next: "done" }
  | { next: "mfa"; phoneHint: string }
  | { next: "enrollPhone" }
  | { next: "enrollCode" }
  | { next: "verifyEmail" }
  | { next: "enrolled" }
  | { next: "denied" }
  | { next: "error"; error: AuthErrorCode };

export interface AuthContextValue {
  status: AuthStatus;
  profile: AdminProfile | null;
  firebaseConfigured: boolean;
  /** The server wants a fresh sign-in before a sensitive action (code REAUTH_REQUIRED). */
  reauthRequired: boolean;
  /** Starts watching the Firebase session. Called by admin pages only, so the public site never loads Firebase. */
  init: () => void;
  signIn: (email: string, password: string) => Promise<Step>;
  signInWithGoogle: () => Promise<Step>;
  confirmMfa: (code: string) => Promise<Step>;
  startEnrollment: (phone: string) => Promise<Step>;
  confirmEnrollment: (code: string) => Promise<Step>;
  sendVerificationEmail: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
  signOut: () => Promise<void>;
  /** UI convenience only. The server enforces every permission on every request. */
  can: (permission: string) => boolean;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

const codeOf = (err: unknown) => (typeof err === "object" && err !== null ? (err as { code?: string }).code : undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<AuthStatus>("idle");
  const [profile, setProfile] = useState<AdminProfile | null>(null);
  const [reauthRequired, setReauthRequired] = useState(false);
  const started = useRef(false);
  /** True while a sign-in is in progress, so the session watcher does not race the login screen. */
  const flowActive = useRef(false);
  const unsubscribe = useRef<(() => void) | null>(null);
  const firebaseConfigured = adminAuth.isFirebaseConfigured();

  useEffect(() => () => unsubscribe.current?.(), []);

  const finish = () => { flowActive.current = false; };

  const init = useCallback(() => {
    if (started.current) return;
    started.current = true;
    if (!adminAuth.isFirebaseConfigured()) { setStatus("signedOut"); return; }
    setStatus("loading");
    setTokenProvider(adminAuth.getIdToken);
    apiEvents.onReauthRequired = () => setReauthRequired(true);
    adminAuth
      .watchAuth(async (user) => {
        if (flowActive.current) return;
        if (!user) { setProfile(null); setStatus("signedOut"); return; }
        try {
          setProfile(await authService.getMe()); // restored session: no new LOGIN audit entry
          setStatus("signedIn");
        } catch (err) {
          setProfile(null);
          setStatus("signedOut");
          if (err instanceof ApiError && (err.status === 401 || err.status === 403)) void adminAuth.signOutFirebase().catch(() => undefined);
        }
      })
      .then((unsub) => { unsubscribe.current = unsub; })
      .catch(() => setStatus("signedOut"));
  }, []);

  /** Asks the backend whether this Firebase user is an administrator, and what they may do. */
  const establish = useCallback(async (): Promise<Step> => {
    try {
      setProfile(await authService.createSession());
      setStatus("signedIn");
      finish();
      return { next: "done" };
    } catch (err) {
      if (err instanceof ApiError) {
        if (err.code === "EMAIL_NOT_VERIFIED") return { next: "verifyEmail" };
        if (err.code === "MFA_REQUIRED") return { next: "enrollPhone" };
        if (err.code === "ACCESS_DENIED") {
          await adminAuth.signOutFirebase().catch(() => undefined);
          setStatus("signedOut");
          finish();
          return { next: "denied" };
        }
        if (err.code === "GOOGLE_REQUIRED") {
          await adminAuth.signOutFirebase().catch(() => undefined);
          setStatus("signedOut");
          finish();
          return { next: "error", error: "google_required" };
        }
        if (err.code === "NETWORK") return { next: "error", error: "network" };
      }
      return { next: "error", error: "unknown" };
    }
  }, []);

  const guarded = useCallback(async (run: () => Promise<Step>, endFlowOnError = true): Promise<Step> => {
    try {
      return await run();
    } catch (err) {
      if (endFlowOnError) finish();
      return { next: "error", error: mapFirebaseError(codeOf(err)) };
    }
  }, []);

  const signIn = useCallback(
    (email: string, password: string) =>
      guarded(async () => {
        flowActive.current = true;
        setReauthRequired(false);
        const result = await adminAuth.signInWithPassword(email.trim(), password, RECAPTCHA_CONTAINER_ID);
        return result.kind === "mfa" ? { next: "mfa", phoneHint: result.phoneHint } : establish();
      }),
    [guarded, establish],
  );

  const signInWithGoogle = useCallback(
    () =>
      guarded(async () => {
        flowActive.current = true;
        setReauthRequired(false);
        const result = await adminAuth.signInWithGoogle(RECAPTCHA_CONTAINER_ID);
        return result.kind === "mfa" ? { next: "mfa", phoneHint: result.phoneHint } : establish();
      }),
    [guarded, establish],
  );

  const confirmMfa = useCallback(
    (code: string) => guarded(async () => { await adminAuth.confirmMfaCode(code); return establish(); }, false),
    [guarded, establish],
  );

  const startEnrollment = useCallback(
    (phone: string) =>
      guarded(async () => {
        const e164 = toBangladeshE164(phone);
        if (!e164) return { next: "error", error: "invalid_phone" };
        await adminAuth.startEnrollment(e164, RECAPTCHA_CONTAINER_ID);
        return { next: "enrollCode" };
      }, false),
    [guarded],
  );

  const confirmEnrollment = useCallback(
    (code: string) =>
      guarded(async () => {
        await adminAuth.confirmEnrollment(code);
        // The current session was created before the second factor existed: sign in again so the token carries it.
        await adminAuth.signOutFirebase();
        finish();
        return { next: "enrolled" };
      }, false),
    [guarded],
  );

  const signOut = useCallback(async () => {
    try { if (profile) await authService.logout(); } catch { /* still sign out locally */ }
    await adminAuth.signOutFirebase().catch(() => undefined);
    setProfile(null);
    setStatus("signedOut");
    setReauthRequired(false);
    finish();
  }, [profile]);

  const value = useMemo<AuthContextValue>(
    () => ({
      status, profile, firebaseConfigured, reauthRequired, init, signIn, signInWithGoogle, confirmMfa, startEnrollment, confirmEnrollment, signOut,
      sendVerificationEmail: adminAuth.sendVerificationEmail,
      sendPasswordReset: adminAuth.sendPasswordReset,
      can: (permission) => profile?.permissions.includes(permission) ?? false,
    }),
    [status, profile, firebaseConfigured, reauthRequired, init, signIn, signInWithGoogle, confirmMfa, startEnrollment, confirmEnrollment, signOut],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
