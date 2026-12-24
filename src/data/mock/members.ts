import type { Member } from "@/types/content";
import president from "@/data/image/leaders/Nazrul Islam.jpg";
import vp from "@/data/image/leaders/Oli Ullah.jpeg";
import member1 from "@/data/image/leaders/Faisal Sarkar.jpeg";
import towhidul from "@/data/image/leaders/Towhidul.jpeg";
import abid from "@/data/image/leaders/abid.png";

/**
 * PLACEHOLDER organizational body. No real names or positions are invented.
 * To fill in a member: set `name`, `bio` (both languages), `photo` ("/images/members/x.webp") and optional `socials`.
 * To add executive or general members, add more entries with the matching role.
 * 
export type MemberRole =
  | "chairman" | "president" | "vicePresident" | "generalSecretary"
  | "jointSecretary" | "treasurer" | "executiveMember" | "generalMember";
 */
export const MEMBERS: Member[] = [
  {
    id: "m1",
    role: "chairman",
    name: {
      en: "Md. Nazrul Islam",
      bn: "মোঃ নজরুল ইসলাম",
    },
    bio: {
      en: `MSc in Education (Early Years Pedagogy) from  University of the West of Scotland (UWS).
      Instructor, Upazila Resource Centre (URC), Companiganj, Sylhet.
      Awarded the Best National URC Instructor in 2012
      `,
      bn: `ইউনিভার্সিটি অব দ্য ওয়েস্ট অব স্কটল্যান্ড (UWS) থেকে শিক্ষা বিষয়ে (প্রারম্ভিক শৈশব শিক্ষণ পদ্ধতি) স্নাতকোত্তর (MSc) ডিগ্রি অর্জন করেছেন।
উপজেলা রিসোর্স সেন্টার (URC), কোম্পানীগঞ্জ, সিলেট-এ ইন্সট্রাক্টর হিসেবে কর্মরত।
২০১২ সালে জাতীয় পর্যায়ে শ্রেষ্ঠ উপজেলা রিসোর্স সেন্টার (URC) ইন্সট্রাক্টর হিসেবে পুরস্কৃত হয়েছেন।`,
    },
    photo: president,
  },
  {
    id: "m2",
    role: "generalSecretary",
    name: {
      en: "Md. Oli Ullah",
      bn: "মোঃ উলি উল্লাহ",
    },
    bio: {
      en: "General Secretary of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের সাধারন সম্পাদক",
    },
    photo: vp,
  },
  {
    id: "m3",
    role: "treasurer",
    name: {
      en: "Mr. Abu Sayed",
      bn: "জনাব আবু সায়েদ",
    },
    bio: {
      en: "Treasurer of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের কোষাধ্যক্ষ",
    },
    photo: null,
  },
  {
    id: "m4",
    role: "executiveMember",
    name: {
      en: "Professor Abidur Rahman",
      bn: "প্রফেসর আবিদুর রহমান",
    },
    bio: {
      en: "Associate Professor, Department of English, Dania College, Jatrabari, Dhaka-1236",
      bn: "সহযোগী অধ্যাপক, ইংরেজি বিভাগ, দানিয়া কলেজ, যাত্রাবাড়ী, ঢাকা-১২৩৬",
    },
    photo: abid,
  },
   {
    id: "m7",
    role: "executiveMember",
    name: {
      en: "Professor Touhidul Islam",
      bn: "প্রফেসর তৌহিদুল ইসলাম",
    },
    bio: {
      en: "Associate Professor, Economics, Habiganj Govt. Brindaban College.",
      bn: "সহযোগী অধ্যাপক, অর্থনীতি, হবিগঞ্জ সরকারি বৃন্দাবন কলেজ।",
    },
    photo: towhidul,
  },
    {
    id: "m6",
    role: "executiveMember",
    name: {
      en: "Dr. Billal Hossain",
      bn: "ড. বিল্লাল হোসাইন",
    },
    bio: {
      en: "General Member of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের সাধারণ সদস্য",
    },
    photo: null,
  },
  {
    id: "m5",
    role: "executiveMember",
    name: {
      en: "Mr. Faisal Sarkar",
      bn: "জনাব ফয়সাল সরকার",
    },
    bio: {
      en: "Executive Member of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের নির্বাহী সদস্য",
    },
    photo: member1,
  },

 
];
