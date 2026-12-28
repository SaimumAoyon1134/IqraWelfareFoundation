import { useEffect, useState, type FormEvent, type ReactNode } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Button, Container, LogoMark, inputClass } from "@/components/common";
import { Seo } from "@/components/common/Seo";
import { GeometricPattern } from "@/components/quran/GeometricPattern";
import { RECAPTCHA_CONTAINER_ID, type Step } from "@/context/AuthContext";
import { useAuth } from "@/hooks/useAuth";
import { AUTH_MESSAGES, type AuthErrorCode } from "@/lib/authErrors";
import { USE_MOCK } from "@/services/api";

/** The email-and-password form is off unless VITE_ADMIN_PASSWORD_LOGIN=true: the administrator signs in with Google. */
const PASSWORD_LOGIN = import.meta.env.VITE_ADMIN_PASSWORD_LOGIN === "true";

type Phase = "credentials" | "mfa" | "verifyEmail" | "enrollPhone" | "enrollCode" | "enrolled" | "denied" | "resetSent";

/** The standard multicolour Google "G". */
const GoogleG = () => (
  <svg aria-hidden viewBox="0 0 48 48" className="h-5 w-5">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.5 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.7c-.6 3-2.3 5.5-4.8 7.2l7.6 5.9c4.4-4.1 7-10.1 7-17.6z" />
    <path fill="#FBBC05" d="M10.5 28.7A14.5 14.5 0 0 1 9.5 24c0-1.6.3-3.2.8-4.7l-7.9-6.1A24 24 0 0 0 0 24c0 3.9.9 7.5 2.6 10.8l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.6-5.9c-2.1 1.4-4.9 2.3-8.3 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

function Field({ id, label, children }: { id: string; label: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-2 block font-semibold text-forest">{label}</label>
      {children}
    </div>
  );
}

/** Administrator sign-in: password, SMS code, first-time SMS setup and email verification, one step at a time. */
export default function AdminLoginPage() {
  const auth = useAuth();
  const navigate = useNavigate();
  const from = (useLocation().state as { from?: string } | null)?.from ?? "/admin";
  const [phase, setPhase] = useState<Phase>("credentials");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [code, setCode] = useState("");
  const [phone, setPhone] = useState("");
  const [hint, setHint] = useState("");
  const [error, setError] = useState<AuthErrorCode | null>(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const { init, status } = auth;

  useEffect(() => { init(); }, [init]);
  useEffect(() => { if (status === "signedIn") navigate(from, { replace: true }); }, [status, from, navigate]);

  const apply = (step: Step) => {
    setCode("");
    switch (step.next) {
      case "mfa": setHint(step.phoneHint); setPhase("mfa"); break;
      case "enrollPhone": setPhase("enrollPhone"); break;
      case "enrollCode": setPhase("enrollCode"); break;
      case "verifyEmail": setPhase("verifyEmail"); break;
      case "enrolled": setPhase("enrolled"); break;
      case "denied": setPhase("denied"); break;
      case "error": setError(step.error); break;
      case "done": break;
    }
  };

  const run = async (action: () => Promise<Step>) => {
    setBusy(true);
    setError(null);
    setNotice(null);
    apply(await action());
    setBusy(false);
  };

  const submit = (action: () => Promise<Step>) => (e: FormEvent) => { e.preventDefault(); void run(action); };
  const disabled = busy || !auth.firebaseConfigured || USE_MOCK;

  const reset = async () => {
    if (!email.trim()) { setError("invalid_credentials"); return; }
    setBusy(true);
    setError(null);
    try { await auth.sendPasswordReset(email.trim()); } catch { /* the same answer either way: no account enumeration */ }
    setBusy(false);
    setPhase("resetSent");
  };

  const sendVerification = async () => {
    setBusy(true);
    try { await auth.sendVerificationEmail(); setNotice("Verification email sent. Open the link in it, then sign in again."); } catch { setError("unknown"); }
    setBusy(false);
  };

  const backToSignIn = async () => { await auth.signOut(); setPhase("credentials"); setPassword(""); setError(null); setNotice(null); };

  return (
    <>
      <Seo title="Administrator sign-in" noIndex path="/admin/login" />
      <div className="relative isolate grid min-h-screen place-items-center overflow-hidden bg-forest-dark py-12">
        <GeometricPattern className="-z-10 text-gold opacity-15" />
        <Container className="max-w-lg">
          <div className="rounded-3xl bg-white p-6 shadow-lift sm:p-10">
            <div className="mb-6 flex items-center gap-3">
              <LogoMark className="h-16 w-16" />
              <h1 className="text-h3 text-forest">Administrator sign-in</h1>
            </div>

            {!auth.firebaseConfigured && <p role="alert" className="mb-5 rounded-xl bg-gold-soft p-4 text-ink">{AUTH_MESSAGES.not_configured} Add the Firebase settings to the .env file.</p>}
            {USE_MOCK && <p role="alert" className="mb-5 rounded-xl bg-gold-soft p-4 text-ink">The website is running on sample data (no backend address is set), so sign-in is unavailable.</p>}
            {error && <p role="alert" className="mb-5 rounded-xl bg-red-50 p-4 font-medium text-red-800">{AUTH_MESSAGES[error]}</p>}
            {notice && <p role="status" className="mb-5 rounded-xl bg-mist p-4 font-medium text-forest">{notice}</p>}

            {phase === "credentials" && (
              <div className="mb-6 space-y-5">
                <Button type="button" variant="outline" size="lg" className="w-full" disabled={disabled} onClick={() => void run(() => auth.signInWithGoogle())} leftIcon={<GoogleG />}>
                  {busy ? "Signing in" : "Continue with Google"}
                </Button>
                {PASSWORD_LOGIN ? (
                  <p className="flex items-center gap-3 text-sm text-ink/70" aria-hidden><span className="h-px flex-1 bg-forest/15" />or use email and password<span className="h-px flex-1 bg-forest/15" /></p>
                ) : (
                  <p className="text-center text-sm text-ink/70">Sign in with the foundation&rsquo;s Google account.</p>
                )}
              </div>
            )}

            {phase === "credentials" && PASSWORD_LOGIN && (
              <form onSubmit={submit(() => auth.signIn(email, password))} className="space-y-5" noValidate>
                <Field id="email" label="Email"><input id="email" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputClass} /></Field>
                <Field id="password" label="Password"><input id="password" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} className={inputClass} /></Field>
                <Button type="submit" size="lg" className="w-full" disabled={disabled || !email || !password}>{busy ? "Signing in" : "Sign in"}</Button>
                <button type="button" onClick={() => void reset()} disabled={disabled} className="block w-full text-center text-sm font-semibold text-forest underline underline-offset-4">
                  Forgot password, or first-time setup
                </button>
              </form>
            )}

            {phase === "resetSent" && (
              <div className="space-y-5">
                <p className="text-ink/85">If that email belongs to an administrator, a message with a link to set a password is on its way. Newly invited administrators use this link to choose their first password.</p>
                <Button className="w-full" onClick={() => setPhase("credentials")}>Back to sign in</Button>
              </div>
            )}

            {phase === "mfa" && (
              <form onSubmit={submit(() => auth.confirmMfa(code))} className="space-y-5" noValidate>
                <p className="text-ink/85">We sent a code by SMS to <strong>{hint || "your phone"}</strong>.</p>
                <Field id="code" label="6-digit code"><input id="code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} /></Field>
                <Button type="submit" size="lg" className="w-full" disabled={disabled || code.length < 6}>{busy ? "Checking" : "Confirm and sign in"}</Button>
              </form>
            )}

            {phase === "verifyEmail" && (
              <div className="space-y-5">
                <p className="text-ink/85">Your email address must be verified before you can sign in.</p>
                <Button className="w-full" onClick={() => void sendVerification()} disabled={busy}>Send verification email</Button>
                <Button variant="outline" className="w-full" onClick={() => void backToSignIn()}>I have verified it, sign in again</Button>
              </div>
            )}

            {phase === "enrollPhone" && (
              <form onSubmit={submit(() => auth.startEnrollment(phone))} className="space-y-5" noValidate>
                <p className="text-ink/85">Your role requires <strong>SMS two-step verification</strong>. Add your mobile number to continue.</p>
                <Field id="phone" label="Mobile number"><input id="phone" type="tel" autoComplete="tel" placeholder="01712345678" required value={phone} onChange={(e) => setPhone(e.target.value)} className={inputClass} /></Field>
                <Button type="submit" size="lg" className="w-full" disabled={disabled || !phone}>{busy ? "Sending" : "Send code"}</Button>
                <button type="button" onClick={() => void backToSignIn()} className="block w-full text-center text-sm font-semibold text-forest underline underline-offset-4">Cancel</button>
              </form>
            )}

            {phase === "enrollCode" && (
              <form onSubmit={submit(() => auth.confirmEnrollment(code))} className="space-y-5" noValidate>
                <p className="text-ink/85">Enter the code we sent to your phone.</p>
                <Field id="enroll-code" label="6-digit code"><input id="enroll-code" inputMode="numeric" autoComplete="one-time-code" required value={code} onChange={(e) => setCode(e.target.value)} className={inputClass} /></Field>
                <Button type="submit" size="lg" className="w-full" disabled={disabled || code.length < 6}>{busy ? "Checking" : "Confirm"}</Button>
              </form>
            )}

            {phase === "enrolled" && (
              <div className="space-y-5">
                <p className="text-ink/85">SMS verification is now on. Please sign in again: you will be asked for a code each time.</p>
                <Button className="w-full" onClick={() => { setPassword(""); setPhase("credentials"); }}>Sign in</Button>
              </div>
            )}

            {phase === "denied" && (
              <div className="space-y-5">
                <p role="alert" className="text-ink/85">Access denied. Only the foundation&rsquo;s administrator account can sign in here. Make sure you chose the right Google account.</p>
                <Button className="w-full" onClick={() => { setPassword(""); setPhase("credentials"); }}>Back to sign in</Button>
              </div>
            )}

            {/* Firebase renders its invisible security check (reCAPTCHA) here when an SMS is sent. */}
            <div id={RECAPTCHA_CONTAINER_ID} />
          </div>
        </Container>
      </div>
    </>
  );
}
