// import { api, USE_MOCK, mockDelay } from "./api";

// export interface ContactPayload {
//   name: string;
//   email: string;
//   phone?: string;
//   subject: string;
//   message: string;
// }

// /**
//  * Sends the contact form. Until VITE_API_BASE_URL is set there is no backend, so this
//  * reports `delivered: false` (the UI says so honestly instead of faking a "sent" message).
//  * Expected backend: POST {VITE_API_BASE_URL}/contact  with the JSON payload, 2xx on success.
//  */
// export async function submitContact(payload: ContactPayload): Promise<{ delivered: boolean }> {
//   if (USE_MOCK) return mockDelay({ delivered: false }, 600);
//   await api.post("/contact", payload);
//   return { delivered: true };
// }

import emailjs from "@emailjs/browser";

export interface ContactPayload {
name: string;
email: string;
phone?: string;
subject: string;
message: string;
}

export async function submitContact(
payload: ContactPayload
): Promise<{ delivered: boolean }> {
const serviceId = import.meta.env.VITE_EMAILJS_SERVICE_ID;
const templateId = import.meta.env.VITE_EMAILJS_TEMPLATE_ID;
const publicKey = import.meta.env.VITE_EMAILJS_PUBLIC_KEY;

if (!serviceId || !templateId || !publicKey) {
throw new Error("EmailJS configuration is missing.");
}

await emailjs.send(
serviceId,
templateId,
{
name: payload.name,
email: payload.email,
phone: payload.phone || "Not provided",
subject: payload.subject,
message: payload.message,
},
{ publicKey }
);

return { delivered: true };
}