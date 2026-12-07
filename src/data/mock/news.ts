import { placeholderImage as img } from "@/utils/placeholder";
import type { NewsItem } from "@/types/content";

const BODY = {
  en: ["This is placeholder content. Replace it with the full text of an official story, announcement or event description.", "Add details such as who is involved, what happened or will happen, and how people can take part."],
  bn: ["এটি নমুনা কনটেন্ট। এখানে অফিসিয়াল খবর, ঘোষণা বা ইভেন্টের পূর্ণ বিবরণ দিন।", "কারা জড়িত, কী ঘটেছে বা ঘটবে এবং মানুষ কীভাবে অংশ নিতে পারে, এসব তথ্য যোগ করুন।"],
};
const VENUE = { en: "Venue to be announced", bn: "স্থান ঘোষণা করা হবে" };

/** SAMPLE items so layouts and filters can be reviewed. Replace with official news and remove `isSample`. */
export const NEWS: NewsItem[] = [
  { id: "n1", slug: "sample-announcement", category: "announcement", isSample: true, date: "2026-11-28", image: img(41, "green"), body: BODY,
    title: { en: "Sample announcement title", bn: "নমুনা ঘোষণার শিরোনাম" },
    excerpt: { en: "This is placeholder text. Replace it with an official announcement from the foundation.", bn: "এটি নমুনা লেখা। ফাউন্ডেশনের অফিসিয়াল ঘোষণা দিয়ে এটি প্রতিস্থাপন করুন।" } },
  { id: "n2", slug: "sample-event", category: "event", isSample: true, date: "2026-11-20", eventDate: "2026-11-25", location: VENUE, image: img(42, "gold"), body: BODY,
    title: { en: "Sample event title", bn: "নমুনা ইভেন্টের শিরোনাম" },
    excerpt: { en: "This is placeholder text. Add the real event date, place and details here.", bn: "এটি নমুনা লেখা। এখানে ইভেন্টের প্রকৃত তারিখ, স্থান ও বিবরণ যোগ করুন।" } },
  { id: "n3", slug: "sample-news", category: "news", isSample: true, date: "2026-11-10", image: img(43, "mist"), body: BODY,
    title: { en: "Sample news headline", bn: "নমুনা সংবাদের শিরোনাম" },
    excerpt: { en: "This is placeholder text. Replace it with a real story from the foundation's work.", bn: "এটি নমুনা লেখা। ফাউন্ডেশনের কাজের প্রকৃত খবর দিয়ে এটি প্রতিস্থাপন করুন।" } },
  { id: "n4", slug: "sample-story", category: "news", isSample: true, date: "2026-11-02", image: img(44, "green"), body: BODY,
    title: { en: "Sample story from the field", bn: "মাঠপর্যায়ের নমুনা গল্প" },
    excerpt: { en: "Placeholder text for a volunteer or community story.", bn: "স্বেচ্ছাসেবক বা সম্প্রদায়ের গল্পের জন্য নমুনা লেখা।" } },
  { id: "n5", slug: "sample-notice-update", category: "announcement", isSample: true, date: "2026-10-25", image: img(45, "gold"), body: BODY,
    title: { en: "Sample organizational update", bn: "সংগঠনের নমুনা হালনাগাদ" },
    excerpt: { en: "Placeholder text for an internal update or schedule change.", bn: "অভ্যন্তরীণ হালনাগাদ বা সূচি পরিবর্তনের জন্য নমুনা লেখা।" } },
  { id: "n6", slug: "sample-upcoming-event", category: "event", isSample: true, date: "2026-12-01", eventDate: "2027-01-15", location: VENUE, image: img(46, "mist"), body: BODY,
    title: { en: "Sample upcoming event", bn: "নমুনা আসন্ন ইভেন্ট" },
    excerpt: { en: "Placeholder text for an upcoming event. Add the real date and venue.", bn: "আসন্ন ইভেন্টের জন্য নমুনা লেখা। প্রকৃত তারিখ ও স্থান যোগ করুন।" } },
];
