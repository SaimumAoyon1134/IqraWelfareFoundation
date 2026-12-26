import type { Auth, MultiFactorError, MultiFactorResolver, PhoneMultiFactorInfo, RecaptchaVerifier } from "firebase/auth";

/**
 * Everything that talks to Firebase lives here, and the Firebase SDK is loaded on demand: visitors to the public
 * site never download it. Firebase proves WHO someone is; the backend decides whether they are an administrator.
 */
type Sdk = typeof import("firebase/auth");
interface Loaded { auth: Auth; sdk: Sdk }

let loading: Promise<Loaded> | null = null;
let resolver: MultiFactorResolver | null = null;
let verificationId: string | null = null;
let recaptcha: RecaptchaVerifier | null = null;

export const isFirebaseConfigured = (): boolean =>
  Boolean(import.meta.env.VITE_FIREBASE_API_KEY && import.meta.env.VITE_FIREBASE_PROJECT_ID && import.meta.env.VITE_FIREBASE_APP_ID);

function load(): Promise<Loaded> {
  if (!isFirebaseConfigured()) return Promise.reject(Object.assign(new Error("Firebase is not configured"), { code: "app/not-configured" }));
  if (!loading) {
    loading = (async () => {
      const [{ initializeApp, getApps }, sdk] = await Promise.all([import("firebase/app"), import("firebase/auth")]);
      const app = getApps()[0] ?? initializeApp({
        apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
        authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
        projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
        appId: import.meta.env.VITE_FIREBASE_APP_ID,
      });
      const auth = sdk.getAuth(app);
      const emulator = import.meta.env.VITE_FIREBASE_AUTH_EMULATOR;
      if (emulator) sdk.connectAuthEmulator(auth, emulator, { disableWarnings: true });
      return { auth, sdk };
    })();
  }
  return loading;
}

const fail = (code: string): never => {
  throw Object.assign(new Error(code), { code });
};

async function newRecaptcha(containerId: string): Promise<RecaptchaVerifier> {
  const { auth, sdk } = await load();
  recaptcha?.clear();
  recaptcha = new sdk.RecaptchaVerifier(auth, containerId, { size: "invisible" });
  return recaptcha;
}

export interface FirebaseUserInfo { email: string | null; emailVerified: boolean }

export async function watchAuth(cb: (user: FirebaseUserInfo | null) => void): Promise<() => void> {
  const { auth, sdk } = await load();
  return sdk.onAuthStateChanged(auth, (u) => cb(u ? { email: u.email, emailVerified: u.emailVerified } : null));
}

/** The current ID token (Firebase refreshes it before it expires), or null when signed out. */
export async function getIdToken(): Promise<string | null> {
  const { auth } = await load();
  return (await auth.currentUser?.getIdToken()) ?? null;
}

export type PasswordSignIn = { kind: "signedIn" } | { kind: "mfa"; phoneHint: string };

/** If Firebase says a second factor is needed, sends the SMS code and returns `mfa`; any other error is passed on. */
async function secondFactorOrThrow(err: unknown, recaptchaContainerId: string): Promise<PasswordSignIn> {
  const { auth, sdk } = await load();
  if ((err as { code?: string }).code !== "auth/multi-factor-auth-required") throw err;
  resolver = sdk.getMultiFactorResolver(auth, err as MultiFactorError);
  const hint = resolver.hints.find((h) => h.factorId === sdk.PhoneMultiFactorGenerator.FACTOR_ID) as PhoneMultiFactorInfo | undefined;
  if (!hint) return fail("auth/unsupported-second-factor");
  verificationId = await new sdk.PhoneAuthProvider(auth).verifyPhoneNumber({ multiFactorHint: hint, session: resolver.session }, await newRecaptcha(recaptchaContainerId));
  return { kind: "mfa", phoneHint: hint.phoneNumber ?? "" };
}

/** Email + password. If the account has SMS two-step verification, sends the code and returns `mfa`. */
export async function signInWithPassword(email: string, password: string, recaptchaContainerId: string): Promise<PasswordSignIn> {
  const { auth, sdk } = await load();
  try {
    await sdk.signInWithEmailAndPassword(auth, email, password);
    return { kind: "signedIn" };
  } catch (err) {
    return secondFactorOrThrow(err, recaptchaContainerId);
  }
}

/** "Continue with Google": no password to create, remember or leak. Google proves the email address. */
export async function signInWithGoogle(recaptchaContainerId: string): Promise<PasswordSignIn> {
  const { auth, sdk } = await load();
  const provider = new sdk.GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" }); // always let the person choose the right Google account
  try {
    await sdk.signInWithPopup(auth, provider);
    return { kind: "signedIn" };
  } catch (err) {
    return secondFactorOrThrow(err, recaptchaContainerId);
  }
}

export async function confirmMfaCode(code: string): Promise<void> {
  const { sdk } = await load();
  if (!resolver || !verificationId) return fail("auth/missing-verification-code");
  const assertion = sdk.PhoneMultiFactorGenerator.assertion(sdk.PhoneAuthProvider.credential(verificationId, code.trim()));
  await resolver.resolveSignIn(assertion);
  resolver = null;
  verificationId = null;
}

/** First-time SMS enrolment for a signed-in user (needs a verified email). */
export async function startEnrollment(phoneE164: string, recaptchaContainerId: string): Promise<void> {
  const { auth, sdk } = await load();
  const user = auth.currentUser;
  if (!user) return fail("auth/requires-recent-login");
  const session = await sdk.multiFactor(user).getSession();
  verificationId = await new sdk.PhoneAuthProvider(auth).verifyPhoneNumber({ phoneNumber: phoneE164, session }, await newRecaptcha(recaptchaContainerId));
}

export async function confirmEnrollment(code: string): Promise<void> {
  const { auth, sdk } = await load();
  const user = auth.currentUser;
  if (!user || !verificationId) return fail("auth/missing-verification-code");
  const assertion = sdk.PhoneMultiFactorGenerator.assertion(sdk.PhoneAuthProvider.credential(verificationId, code.trim()));
  await sdk.multiFactor(user).enroll(assertion, "Mobile phone");
  verificationId = null;
}

export async function sendVerificationEmail(): Promise<void> {
  const { auth, sdk } = await load();
  if (auth.currentUser) await sdk.sendEmailVerification(auth.currentUser);
}

/** Also used for first-time setup: a newly invited administrator sets their password through this email. */
export async function sendPasswordReset(email: string): Promise<void> {
  const { auth, sdk } = await load();
  await sdk.sendPasswordResetEmail(auth, email);
}

export async function signOutFirebase(): Promise<void> {
  resolver = null;
  verificationId = null;
  recaptcha?.clear();
  recaptcha = null;
  const { auth, sdk } = await load();
  await sdk.signOut(auth);
}
