/** The same rules as the server (backend: membership.validation.ts), so people see a mistake before sending. The server decides. */
const compact = (v: string): string => v.replace(/[০-৯]/g, (d) => String(d.charCodeAt(0) - 0x09e6)).replace(/[\s()-]/g, "");

export const isName = (v: string): boolean => v.trim().length >= 2 && /^(?=.*\p{L})[\p{Script=Latin}\p{Script=Bengali}\p{M}\u200C\u200D .,'’()-]+$/u.test(v.trim());
export const isEmail = (v: string): boolean => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
export const isMobile = (v: string): boolean => /^(?:\+?880|0)1[3-9]\d{8}$/.test(compact(v));
export const isNid = (v: string): boolean => /^(\d{10}|\d{13}|\d{17})$/.test(compact(v));
export const isTransactionId = (v: string): boolean => /^[A-Z0-9]{8,12}$/i.test(compact(v));
