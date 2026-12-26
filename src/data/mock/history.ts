import type { HistoryMilestone } from "@/types/content";

/** PLACEHOLDER milestones: prompts for real content. Set `year` once the history is verified. */
export const HISTORY: HistoryMilestone[] = [
  {
    id: "h1", year: null,
    title: { en: "Founding of the foundation", bn: "ফাউন্ডেশনের প্রতিষ্ঠা" },
    text: { en: "Add the founding story here: who started the foundation, when, and why.", bn: "এখানে প্রতিষ্ঠার গল্প যোগ করুন: কে, কখন এবং কেন ফাউন্ডেশন শুরু করেছেন।" },
  },
  {
    id: "h2", year: null,
    title: { en: "First humanitarian activities", bn: "প্রথম মানবিক কার্যক্রম" },
    text: { en: "Describe the first verified activities and who they helped.", bn: "প্রথম যাচাইকৃত কার্যক্রম এবং তারা কাদের সহায়তা করেছে তা বর্ণনা করুন।" },
  },
  {
    id: "h3", year: null,
    title: { en: "Growing the community", bn: "সম্প্রদায়ের বিস্তার" },
    text: { en: "Add how volunteers, members and supporters joined the work.", bn: "স্বেচ্ছাসেবক, সদস্য ও সহযোগীরা কীভাবে কাজে যুক্ত হয়েছেন তা যোগ করুন।" },
  },
  {
    id: "h4", year: null,
    title: { en: "Today and tomorrow", bn: "আজ ও আগামী" },
    text: { en: "Share the foundation's current focus and plans.", bn: "ফাউন্ডেশনের বর্তমান মনোযোগ ও পরিকল্পনা জানান।" },
  },
];
