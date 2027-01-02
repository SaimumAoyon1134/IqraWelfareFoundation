import type { Localized } from "@/types";

/** DRAFT wording that describes what the system really does. The foundation must approve it before the form goes live. */
export const MEMBERSHIP_TERMS: { title: Localized; points: Localized[] }[] = [
  {
    title: { en: "Membership terms", bn: "সদস্যপদের শর্তাবলি" },
    points: [
      { en: "The membership fee is BDT 1,000, paid through bKash to the number shown on the membership page.", bn: "সদস্য ফি ১,০০০ টাকা। সদস্যপদ পাতায় দেওয়া নম্বরে বিকাশের মাধ্যমে তা পরিশোধ করতে হয়।" },
      { en: "Sending an application does not make you a member. The administration first compares your transaction ID with the actual payment record, and may approve or reject the application.", bn: "আবেদন পাঠালেই সদস্য হওয়া যায় না। প্রশাসন আগে আপনার ট্রানজ্যাকশন আইডি প্রকৃত পেমেন্টের সঙ্গে মিলিয়ে দেখে, তারপর আবেদন অনুমোদন বা প্রত্যাখ্যান করে।" },
      { en: "You confirm that the information you give is true and that you made the payment.", bn: "আপনি নিশ্চিত করছেন যে আপনার দেওয়া তথ্য সঠিক এবং পেমেন্টটি আপনি করেছেন।" },
      { en: "Each transaction ID can be used for one application only.", bn: "একটি ট্রানজ্যাকশন আইডি দিয়ে একটিমাত্র আবেদন করা যায়।" },
      { en: "An approved member receives a unique membership ID and an official receipt by email.", bn: "অনুমোদিত সদস্য ইমেইলে একটি স্বতন্ত্র সদস্য আইডি ও অফিসিয়াল রসিদ পান।" },
    ],
  },
  {
    title: { en: "Privacy policy for members", bn: "সদস্যদের গোপনীয়তা নীতি" },
    points: [
      { en: "We collect your name, mobile number, email address, bKash transaction ID and, only if you choose to give it, your NID number.", bn: "আমরা আপনার নাম, মোবাইল নম্বর, ইমেইল ঠিকানা, বিকাশ ট্রানজ্যাকশন আইডি এবং আপনি স্বেচ্ছায় দিলে এনআইডি নম্বর সংগ্রহ করি।" },
      { en: "We use this information to verify your payment, manage your membership and contact you about it.", bn: "এই তথ্য আপনার পেমেন্ট যাচাই, সদস্যপদ পরিচালনা এবং এ বিষয়ে আপনার সঙ্গে যোগাযোগের জন্য ব্যবহার করা হয়।" },
      { en: "Only authorised administrators of the foundation can see it. Your mobile number, email, NID and transaction ID are never published.", bn: "শুধু ফাউন্ডেশনের অনুমোদিত প্রশাসকেরা এই তথ্য দেখতে পারেন। আপনার মোবাইল নম্বর, ইমেইল, এনআইডি ও ট্রানজ্যাকশন আইডি কখনও প্রকাশ করা হয় না।" },
      { en: "Your name, membership ID, membership type and joining date appear in the public members directory only if you agree. You can change your mind at any time by contacting us.", bn: "আপনি সম্মতি দিলেই কেবল আপনার নাম, সদস্য আইডি, সদস্যপদের ধরন ও যোগদানের তারিখ উন্মুক্ত সদস্য তালিকায় দেখানো হয়। আমাদের সঙ্গে যোগাযোগ করে যেকোনো সময় সিদ্ধান্ত বদলাতে পারেন।" },
      { en: "Rejected applications are deleted one year after the decision. Membership and payment records are kept for the foundation’s accounts.", bn: "প্রত্যাখ্যাত আবেদন সিদ্ধান্তের এক বছর পর মুছে ফেলা হয়। সদস্যপদ ও পেমেন্টের রেকর্ড ফাউন্ডেশনের হিসাবের জন্য সংরক্ষণ করা হয়।" },
    ],
  },
];
