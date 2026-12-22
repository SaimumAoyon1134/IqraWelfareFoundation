import type { Member } from "@/types/content";
import president from "@/data/image/leaders/Nazrul Islam.jpg";
import vp from "@/data/image/leaders/Oli Ullah.jpeg";
import member1 from "@/data/image/leaders/Faisal Sarkar.jpeg";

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
      en: "Chairman of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের চেয়ারম্যান",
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
      en: "President of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের সভাপতি",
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
      en: "Executive Member of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের নির্বাহী সদস্য",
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
    id: "m7",
    role: "executiveMember",
    name: {
      en: "Professor Touhidul Islam",
      bn: "প্রফেসর তৌহিদুল ইসলাম",
    },
    bio: {
      en: "General Member of Iqra Welfare Foundation",
      bn: "ইকরা ওয়েলফেয়ার ফাউন্ডেশনের সাধারণ সদস্য",
    },
    photo: null,
  },
];
