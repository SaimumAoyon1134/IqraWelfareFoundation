import { placeholderImage as img } from "@/utils/placeholder";
import type { Activity } from "@/types/content";
import HelpInEducation from "@/data/image/activites/HelpInEducation.png";
import MedicalHelp from "@/data/image/activites/MedicalHelp.png";
import HelpInFood from "@/data/image/activites/HelpInFood.png";
import Poverty from "@/data/image/activites/Proverty.png";
import HelpInCriticalSituation from "@/data/image/activites/HelpInCriticalSituation.png";
import WinterCloths from "@/data/image/activites/WinterCloths.png";

const L = (en: string, bn: string) => ({ en, bn });
const LA = (en: string[], bn: string[]) => ({ en, bn });

/** Focus areas (aims), not claims of completed programs. Replace images with real photos when available. */
export const ACTIVITIES: Activity[] = [
  {
    id: "a1", slug: "educational-assistance", icon: "education", featuredOnHome: true, image: HelpInEducation,
    title: L("Educational Assistance", "শিক্ষা সহায়তা"),
    summary: L("Supporting learners with materials and opportunities so education stays within reach.", "শিক্ষার্থীদের শিক্ষাসামগ্রী ও সুযোগ দিয়ে পাশে থাকা, যাতে শিক্ষা নাগালের মধ্যে থাকে।"),
    description: L("We aim to help learners from low-income families continue their education by providing study materials and encouragement.", "আমরা নিম্ন আয়ের পরিবারের শিক্ষার্থীদের শিক্ষাসামগ্রী ও উৎসাহ দিয়ে পড়াশোনা চালিয়ে যেতে সাহায্য করতে চাই।"),
    objectives: LA(["Provide books and study supplies", "Support students at risk of dropping out", "Encourage a habit of learning"], ["বই ও শিক্ষাসামগ্রী সরবরাহ", "ঝরে পড়ার ঝুঁকিতে থাকা শিক্ষার্থীদের সহায়তা", "শেখার অভ্যাস গড়তে উৎসাহ দেওয়া"]),
    impact: LA(["More children able to stay in school", "Greater confidence and opportunity for learners"], ["আরও বেশি শিশুর বিদ্যালয়ে থাকার সুযোগ", "শিক্ষার্থীদের আত্মবিশ্বাস ও সুযোগ বৃদ্ধি"]),
  },
  {
    id: "a2", slug: "medical-assistance", icon: "medical", featuredOnHome: true, image: MedicalHelp,
    title: L("Medical Assistance", "চিকিৎসা সহায়তা"),
    summary: L("Helping families reach basic healthcare and medical support when they need it most.", "প্রয়োজনের সময় পরিবারগুলোকে মৌলিক স্বাস্থ্যসেবা ও চিকিৎসা সহায়তা পেতে সাহায্য করা।"),
    description: L("We aim to help families who cannot afford basic care to reach treatment, medicine and health guidance.", "যে পরিবারগুলো মৌলিক সেবার খরচ বহন করতে পারে না, তাদের চিকিৎসা, ওষুধ ও স্বাস্থ্য-পরামর্শ পেতে সাহায্য করতে চাই।"),
    objectives: LA(["Help cover treatment and medicine costs", "Connect patients with doctors and clinics", "Share basic health information"], ["চিকিৎসা ও ওষুধের খরচে সহায়তা", "রোগীদের চিকিৎসক ও ক্লিনিকের সঙ্গে যুক্ত করা", "মৌলিক স্বাস্থ্য তথ্য ছড়িয়ে দেওয়া"]),
    impact: LA(["Faster access to care for families in need", "Fewer families facing medical hardship alone"], ["প্রয়োজনে থাকা পরিবারের দ্রুত চিকিৎসা পাওয়ার সুযোগ", "চিকিৎসা-সংকটে একা পড়া পরিবারের সংখ্যা কমা"]),
  },
  {
    id: "a3", slug: "food-distribution", icon: "food", featuredOnHome: true, image: HelpInFood,
    title: L("Food Distribution", "খাদ্য বিতরণ"),
    summary: L("Providing food to families facing hunger, especially in hard times.", "ক্ষুধার মুখোমুখি পরিবারগুলোকে, বিশেষ করে কঠিন সময়ে, খাদ্য সরবরাহ করা।"),
    description: L("We aim to make sure families facing hunger have food on the table, especially during hard times and festivals.", "ক্ষুধার মুখোমুখি পরিবারগুলোর, বিশেষ করে কঠিন সময়ে ও উৎসবে, খাবারের ব্যবস্থা নিশ্চিত করতে চাই।"),
    objectives: LA(["Distribute food packages to families in need", "Reach people during crises and festivals", "Work with volunteers and local donors"], ["প্রয়োজনে থাকা পরিবারে খাদ্যসামগ্রী বিতরণ", "সংকট ও উৎসবের সময় মানুষের কাছে পৌঁছানো", "স্বেচ্ছাসেবক ও স্থানীয় দাতাদের সঙ্গে কাজ করা"]),
    impact: LA(["Fewer families going hungry", "Dignity and relief during difficult periods"], ["অভুক্ত থাকা পরিবারের সংখ্যা কমা", "কঠিন সময়ে মর্যাদা ও স্বস্তি"]),
  },
  {
    id: "a4", slug: "poverty-alleviation", icon: "poverty", image: Poverty,
    title: L("Poverty Alleviation", "দারিদ্র্য বিমোচন"),
    summary: L("Building pathways to self-reliance for people living in poverty.", "দারিদ্র্যের মধ্যে থাকা মানুষের স্বনির্ভর হওয়ার পথ তৈরি করা।"),
    description: L("We aim to go beyond short-term help by supporting people to build stable, self-reliant livelihoods.", "স্বল্পমেয়াদি সহায়তার বাইরে গিয়ে মানুষকে স্থিতিশীল ও স্বনির্ভর জীবিকা গড়তে সাহায্য করতে চাই।"),
    objectives: LA(["Support small livelihood opportunities", "Share skills and training", "Guide families toward self-reliance"], ["ছোট জীবিকার সুযোগ তৈরিতে সহায়তা", "দক্ষতা ও প্রশিক্ষণ ছড়িয়ে দেওয়া", "পরিবারকে স্বনির্ভরতার পথে এগিয়ে নেওয়া"]),
    impact: LA(["More families with steady income", "Less dependence on emergency aid"], ["স্থির আয়ের পরিবারের সংখ্যা বৃদ্ধি", "জরুরি সাহায্যের উপর নির্ভরতা কমা"]),
  },
  {
    id: "a5", slug: "emergency-disaster-relief", icon: "disaster", featuredOnHome: true, image: HelpInCriticalSituation,
    title: L("Emergency Disaster Relief", "জরুরি দুর্যোগ ত্রাণ"),
    summary: L("Responding to floods, cyclones and other emergencies with urgent relief.", "বন্যা, ঘূর্ণিঝড় ও অন্যান্য দুর্যোগে জরুরি ত্রাণ নিয়ে পাশে দাঁড়ানো।"),
    description: L("We aim to respond quickly when floods, cyclones and other disasters leave people without shelter, food or safety.", "বন্যা, ঘূর্ণিঝড় ও অন্যান্য দুর্যোগে মানুষ আশ্রয়, খাদ্য ও নিরাপত্তা হারালে দ্রুত সাড়া দিতে চাই।"),
    objectives: LA(["Deliver food, water and basic supplies", "Support affected families with shelter needs", "Coordinate volunteers during emergencies"], ["খাদ্য, পানি ও প্রয়োজনীয় সামগ্রী পৌঁছে দেওয়া", "ক্ষতিগ্রস্ত পরিবারের আশ্রয়ের প্রয়োজনে সহায়তা", "জরুরি সময়ে স্বেচ্ছাসেবকদের সমন্বয়"]),
    impact: LA(["Quicker relief for affected communities", "Safer, more prepared neighbourhoods"], ["ক্ষতিগ্রস্ত এলাকায় দ্রুত ত্রাণ", "আরও নিরাপদ ও প্রস্তুত পাড়া-মহল্লা"]),
  },
  // {
  //   id: "a6", slug: "community-development", icon: "community", image: img(16, "gold"),
  //   title: L("Community Development", "কমিউনিটি উন্নয়ন"),
  //   summary: L("Working with local communities to improve shared spaces and services.", "স্থানীয় সম্প্রদায়ের সঙ্গে মিলে সবার ব্যবহারের স্থান ও সেবার মান উন্নত করা।"),
  //   description: L("We aim to work with neighbours to improve shared spaces and services that make local life safer and healthier.", "স্থানীয় জীবনকে নিরাপদ ও স্বাস্থ্যকর করতে প্রতিবেশীদের সঙ্গে মিলে সবার ব্যবহারের স্থান ও সেবা উন্নত করতে চাই।"),
  //   objectives: LA(["Listen to local needs", "Support community-led improvements", "Encourage neighbours to volunteer together"], ["স্থানীয় প্রয়োজন শোনা", "সম্প্রদায়-নেতৃত্বাধীন উন্নয়নে সহায়তা", "প্রতিবেশীদের একসঙ্গে স্বেচ্ছাসেবায় উৎসাহ"]),
  //   impact: LA(["Stronger, more connected communities", "Better shared spaces and services"], ["আরও শক্তিশালী ও ঐক্যবদ্ধ সম্প্রদায়", "সবার ব্যবহারের স্থান ও সেবার উন্নতি"]),
  // },
  {
    id: "a7", slug: "winter-clothing-distribution", icon: "winter", image: WinterCloths,
    title: L("Winter Clothing Distribution", "শীতবস্ত্র বিতরণ"),
    summary: L("Keeping vulnerable people warm through the cold season.", "শীত মৌসুমে অসহায় মানুষকে উষ্ণ রাখতে শীতবস্ত্র পৌঁছে দেওয়া।"),
    description: L("We aim to keep people warm during cold months by distributing blankets and winter clothing to those who need them.", "শীতের মাসগুলোতে যাঁদের প্রয়োজন, তাঁদের কম্বল ও শীতবস্ত্র দিয়ে উষ্ণ রাখতে চাই।"),
    objectives: LA(["Collect blankets and warm clothing", "Reach elderly people, children and the homeless", "Distribute with care and dignity"], ["কম্বল ও গরম কাপড় সংগ্রহ", "বয়স্ক, শিশু ও গৃহহীনদের কাছে পৌঁছানো", "যত্ন ও মর্যাদার সঙ্গে বিতরণ"]),
    impact: LA(["Fewer people suffering from the cold", "Comfort for the most vulnerable in winter"], ["শীতে কষ্ট পাওয়া মানুষের সংখ্যা কমা", "শীতে সবচেয়ে অসহায়দের স্বস্তি"]),
  },
  // {
  //   id: "a8", slug: "social-awareness-programs", icon: "awareness", image: img(18, "mist"),
  //   title: L("Social Awareness Programs", "সামাজিক সচেতনতামূলক কর্মসূচি"),
  //   summary: L("Raising awareness on health, education and social responsibility.", "স্বাস্থ্য, শিক্ষা ও সামাজিক দায়বদ্ধতা নিয়ে সচেতনতা বাড়ানো।"),
  //   description: L("We aim to share knowledge about health, education and social responsibility so communities can help themselves and each other.", "স্বাস্থ্য, শিক্ষা ও সামাজিক দায়বদ্ধতা নিয়ে জ্ঞান ছড়িয়ে দিতে চাই, যাতে সম্প্রদায় নিজেদের ও একে অপরকে সাহায্য করতে পারে।"),
  //   objectives: LA(["Run awareness sessions and campaigns", "Share clear, practical information", "Encourage responsible, caring behaviour"], ["সচেতনতামূলক সভা ও ক্যাম্পেইন আয়োজন", "স্পষ্ট ও ব্যবহারিক তথ্য ছড়ানো", "দায়িত্বশীল ও যত্নশীল আচরণে উৎসাহ"]),
  //   impact: LA(["More informed communities", "A stronger culture of caring for others"], ["আরও সচেতন সম্প্রদায়", "অন্যের প্রতি যত্নের সংস্কৃতি শক্তিশালী হওয়া"]),
  // },
];
