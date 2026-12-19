import type { Notice } from "@/types/content";

/** SAMPLE notices. To attach a file: put it in /public/documents and set `attachment: { url: "/documents/file.pdf" }`. */
export const NOTICES: Notice[] = [
  {
    id: "t1",
    type: "official",
    pinned: true,
    isSample: false,
    date: "2026-12-19",
    attachment: { url: "public/documents/পরিচালনা-পরিষদের-পরিচয়.pdf" },
    title: { en: "Important notice", bn: "পরিচালনা পরিষদের পরিচয়" },
    summary: {
      en: "All administrative, organisational, financial, and social welfare activities of Iqra Welfare Foundation shall be executed by the Central Governing Committee. This committee shall serve as the governing body of the organisation.",
      bn: "ইক্বরা ওয়েলফেয়ার ফাউন্ডেশনের সকল প্রশাসনিক, সাংগঠনিক, আর্থিক ও সমাজসেবামূলক কার্যক্রম কেন্দ্রীয় পরিচালনা পরিষদ পরিচালনা করবে। এই পরিষদই প্রতিষ্ঠানের গভর্নিং বডি হিসেবে দায়িত্ব পালন করবে। ",
    },
  },
  // {
  //   id: "t2",
  //   type: "official",
  //   isSample: true,
  //   date: "2026-11-27",
  //   title: { en: "Sample official announcement", bn: "নমুনা অফিসিয়াল ঘোষণা" },
  //   summary: {
  //     en: "Placeholder text for an official announcement from the foundation.",
  //     bn: "ফাউন্ডেশনের অফিসিয়াল ঘোষণার জন্য নমুনা লেখা।",
  //   },
  // },
  // {
  //   id: "t3",
  //   type: "event",
  //   isSample: true,
  //   date: "2026-11-22",
  //   title: { en: "Sample event advertisement", bn: "নমুনা ইভেন্ট বিজ্ঞপ্তি" },
  //   summary: {
  //     en: "Placeholder text advertising an event. Add the date, time and place.",
  //     bn: "ইভেন্টের বিজ্ঞপ্তির জন্য নমুনা লেখা। তারিখ, সময় ও স্থান যোগ করুন।",
  //   },
  // },
  // {
  //   id: "t4",
  //   type: "recruitment",
  //   isSample: true,
  //   date: "2026-11-15",
  //   deadline: "2026-12-31",
  //   title: { en: "Sample recruitment notice", bn: "নমুনা নিয়োগ বিজ্ঞপ্তি" },
  //   summary: {
  //     en: "Placeholder text for a recruitment notice. Add the role, requirements and how to apply.",
  //     bn: "নিয়োগ বিজ্ঞপ্তির জন্য নমুনা লেখা। পদ, যোগ্যতা ও আবেদনের নিয়ম যোগ করুন।",
  //   },
  // },
  // {
  //   id: "t5",
  //   type: "volunteer",
  //   isSample: true,
  //   date: "2026-11-08",
  //   title: {
  //     en: "Sample volunteer opportunity",
  //     bn: "নমুনা স্বেচ্ছাসেবক সুযোগ",
  //   },
  //   summary: {
  //     en: "Placeholder text inviting volunteers. Describe the work and how to join.",
  //     bn: "স্বেচ্ছাসেবকদের আহ্বানের জন্য নমুনা লেখা। কাজের বিবরণ ও যুক্ত হওয়ার উপায় দিন।",
  //   },
  // },
  // {
  //   id: "t6",
  //   type: "campaign",
  //   isSample: true,
  //   date: "2026-11-01",
  //   title: {
  //     en: "Sample donation campaign notice",
  //     bn: "নমুনা অনুদান ক্যাম্পেইনের নোটিশ",
  //   },
  //   summary: {
  //     en: "Placeholder text for a donation campaign. Only publish verified payment details.",
  //     bn: "অনুদান ক্যাম্পেইনের জন্য নমুনা লেখা। কেবল যাচাইকৃত পেমেন্ট তথ্য প্রকাশ করুন।",
  //   },
  // },
];
