import { placeholderImage as img } from "@/utils/placeholder";
import type { Campaign } from "@/types/content";
import HelpInEducation from "@/data/image/activites/HelpInEducation.png";
import HelpInCriticalSituation from "@/data/image/activites/HelpInCriticalSituation.png";
import WinterCloths from "@/data/image/activites/WinterCloths.png";
/** SAMPLE campaigns. Replace titles and amounts with verified data, then remove `isSample`. */
export const CAMPAIGNS: Campaign[] = [
  {
    id: "c1", slug: "winter-clothing-drive", isSample: true, image: WinterCloths, raised: 35000, goal: 100000,
    title: { en: "Winter Clothing Drive", bn: "শীতবস্ত্র সংগ্রহ অভিযান" },
    description: { en: "Help provide warm clothing to people in need this winter.", bn: "এই শীতে অসহায় মানুষের জন্য গরম কাপড়ের ব্যবস্থা করতে সাহায্য করুন।" },
  },
  {
    id: "c2", slug: "education-support", isSample: true, image: HelpInEducation, raised: 60000, goal: 120000,
    title: { en: "Education Support Fund", bn: "শিক্ষা সহায়তা তহবিল" },
    description: { en: "Support books and supplies for students from low-income families.", bn: "নিম্ন আয়ের পরিবারের শিক্ষার্থীদের বই ও শিক্ষাসামগ্রীতে সহায়তা করুন।" },
  },
  {
    id: "c3", slug: "emergency-relief-fund", isSample: true, image: HelpInCriticalSituation, raised: 20000, goal: 150000,
    title: { en: "Emergency Relief Fund", bn: "জরুরি ত্রাণ তহবিল" },
    description: { en: "Be ready to respond quickly when disasters strike.", bn: "দুর্যোগ দেখা দিলে দ্রুত সাড়া দিতে প্রস্তুত থাকতে সাহায্য করুন।" },
  },
];
