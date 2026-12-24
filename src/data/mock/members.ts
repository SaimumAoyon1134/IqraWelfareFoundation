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
      en: "Mohammad Nazrul Islam",
      bn: "মোহাম্মদ নজরুল ইসলাম",
    },
    bio: {
      en: `Mohammad Nazrul Islam is a distinguished education professional currently serving as an Instructor at the Upazila Resource Centre (URC) in Companiganj, Sylhet. He holds an MSc in Education (Early Years Pedagogy) from the University of the West of Scotland (UWS). Recognized for his excellence in the field, he was awarded the Best National URC Instructor in 2012.
As the Founder and Chairman of the Iqra Welfare Foundation, Mohammad Nazrul Islam brings visionary leadership, deep compassion, and an unwavering commitment to social welfare. Drawing on his extensive background in education, he champions sustainable community development, equitable access to learning, and grassroots empowerment. Known for his integrity, strategic foresight, and collaborative approach, he leads the foundation with a clear mission to uplift underprivileged communities and create lasting, positive social impact.
      `,
      bn: `মোহাম্মদ নজরুল ইসলাম একজন বিশিষ্ট শিক্ষা পেশাজীবী। তিনি বর্তমানে সিলেটের কোম্পানীগঞ্জ উপজেলা রিসোর্স সেন্টারে (URC) ইনস্ট্রাক্টর হিসেবে কর্মরত আছেন। তিনি ইউনিভার্সিটি অব দ্য ওয়েস্ট অব স্কটল্যান্ড (UWS) থেকে শিক্ষা বিষয়ে (আর্লি ইয়ার্স পেডাগজি) স্নাতকোত্তর (MSc) ডিগ্রি অর্জন করেছেন। শিক্ষা ক্ষেত্রে অসামান্য অবদানের স্বীকৃতিস্বরূপ তিনি ২০১২ সালে জাতীয় পর্যায়ে শ্রেষ্ঠ ইউআরসি ইনস্ট্রাক্টর হিসেবে পুরস্কৃত হন।

ইকরা ওয়েলফেয়ার ফাউন্ডেশনের প্রতিষ্ঠাতা ও চেয়ারম্যান হিসেবে মোহাম্মদ নজরুল ইসলাম দূরদর্শী নেতৃত্ব, গভীর মানবিক মূল্যবোধ এবং সমাজকল্যাণে অবিচল অঙ্গীকার নিয়ে কাজ করে যাচ্ছেন। শিক্ষা ক্ষেত্রে তাঁর দীর্ঘ অভিজ্ঞতাকে কাজে লাগিয়ে তিনি টেকসই কমিউনিটি উন্নয়ন, শিক্ষার সমান সুযোগ নিশ্চিতকরণ এবং তৃণমূল পর্যায়ে মানুষের ক্ষমতায়নে বিশেষ গুরুত্ব দেন। সততা, সুদূরপ্রসারী চিন্তাভাবনা এবং সম্মিলিত উদ্যোগে বিশ্বাসী এই ব্যক্তিত্বের নেতৃত্বে ফাউন্ডেশনটি সুবিধাবঞ্চিত জনগোষ্ঠীর জীবনমান উন্নয়ন এবং সমাজে দীর্ঘস্থায়ী ইতিবাচক পরিবর্তন সৃষ্টির লক্ষ্যে কাজ করে যাচ্ছে।`,
    },
    photo: president,
  },
  {
    id: "m2",
    role: "generalSecretary",
    name: {
      en: "Mohammad Oli Ullah",
      bn: "মোহাম্মদ অলি উল্লাহ",
    },
    bio: {
      en: `Mohammad Oli Ullah is a professional banker, research-oriented individual, and dedicated social organizer. He currently serves as a Senior Principal Officer in the Investment Administration Division at the Head Office of Islami Bank Bangladesh PLC. Alongside his professional career, he serves as the Secretary of IQRA Welfare Foundation, a social and humanitarian organization. Throughout his extensive banking career, he has gained experience in several key areas, including Investment Administration, General Banking, Foreign Remittance Services, and Risk Management. At different stages of his career, he has served as an In-Charge of General Banking branches and has also worked in the Foreign Remittance Services Division and the Risk Management Wing. His particular areas of interest include the development of interest-free and Shariah-compliant banking systems, personal financial management, and financial literacy. He is also interested in promoting ethical practices, transparency, and financial inclusion within the banking sector. He earned both his BSc (Honours) and MSc degrees from the Department of Applied Chemistry and Chemical Technology at the University of Dhaka. Subsequently, he obtained an MPhil degree in Chemistry from Bangladesh University of Engineering and Technology (BUET) in 2008. He also began doctoral-level research in Chemistry but did not complete the programme. He completed his Higher Secondary Certificate (HSC) from Ramkrishnapur College in 1994 and his Secondary School Certificate (SSC) from Ramkrishnapur K.K.R.K. High School in 1992. His academic foundation in science and research experience have helped develop his analytical thinking, logical reasoning, and spirit of intellectual inquiry. He has considerable experience in social development and organizational leadership, having served as the President of the Civil Society Foundation from 2006 to 2012. He is a lifetime member of the Dhaka University Friends Alliance (DUFA) and serves as the Subject Representative for the Department of Applied Chemistry and Chemical Technology, University of Dhaka, in the organization’s 2027–2028 Executive Committee. As Secretary of IQRA Welfare Foundation, he is actively involved in initiatives related to humanitarian assistance, social welfare, and supporting underprivileged communities. He believes that sustainable positive change can be achieved through collective initiatives, mutual cooperation, and the practice of humanitarian values. Alongside his professional career, he has a particular interest in Quranic studies, Islam and science, ethics, and contemporary perspectives on life. He manages a YouTube channel and Facebook page named “Quranic Insights,” through which he strives to present Quranic teachings, practical life insights, and knowledge-based discussions in a simple and accessible manner for a wider audience.`,
      bn: `মোহাম্মদ অলি উল্লাহ একজন পেশাদার ব্যাংকার, গবেষণামনস্ক ব্যক্তিত্ব এবং সমাজসেবায় নিবেদিত সংগঠক। তিনি ইসলামী ব্যাংক বাংলাদেশ পিএলসি-এর প্রধান কার্যালয়ের ইনভেস্টমেন্ট অ্যাডমিনিস্ট্রেশন ডিভিশনে সিনিয়র প্রিন্সিপাল অফিসার হিসেবে কর্মরত রয়েছেন। পাশাপাশি তিনি সামাজিক ও মানবিক সংগঠন IQRA Welfare Foundation-এর সম্পাদক হিসেবে দায়িত্ব পালন করছেন। পেশাগত দক্ষতা, জ্ঞানচর্চা এবং মানবকল্যাণমূলক কর্মকাণ্ডের সমন্বয়ে সমাজে ইতিবাচক অবদান রাখাই তাঁর কর্মপ্রয়াসের অন্যতম লক্ষ্য।
পেশাগত অভিজ্ঞতা ও আগ্রহ
দীর্ঘ ব্যাংকিং কর্মজীবনে তিনি ইনভেস্টমেন্ট অ্যাডমিনিস্ট্রেশন, জেনারেল ব্যাংকিং, ফরেন রেমিট্যান্স সার্ভিসেস এবং রিস্ক ম্যানেজমেন্টসহ ব্যাংকিংয়ের বিভিন্ন গুরুত্বপূর্ণ ক্ষেত্রে কাজের অভিজ্ঞতা অর্জন করেছেন। কর্মজীবনের বিভিন্ন পর্যায়ে তিনি জেনারেল ব্যাংকিং শাখায় ইনচার্জ হিসেবে দায়িত্ব পালন করেছেন। এ ছাড়া ফরেন রেমিট্যান্স সার্ভিসেস ডিভিশন ও রিস্ক ম্যানেজমেন্ট উইংয়ে দায়িত্ব পালনের মাধ্যমে ব্যাংকিং কার্যক্রমের বহুমাত্রিক অভিজ্ঞতা অর্জন করেছেন।
সুদমুক্ত ও শরিয়াহভিত্তিক ব্যাংকিং ব্যবস্থার উন্নয়ন, ব্যক্তিগত অর্থব্যবস্থাপনা এবং আর্থিক সচেতনতা তাঁর বিশেষ আগ্রহের ক্ষেত্র। ব্যাংকিং ব্যবস্থায় নৈতিকতা, স্বচ্ছতা ও আর্থিক অন্তর্ভুক্তির প্রসারেও তিনি আগ্রহী।
শিক্ষাগত যোগ্যতা ও গবেষণার অভিজ্ঞতা
বিজ্ঞানভিত্তিক শিক্ষার মধ্য দিয়ে তাঁর শিক্ষাজীবনের সূচনা। ঢাকা বিশ্ববিদ্যালয়ের ফলিত রসায়ন ও রাসায়নিক প্রযুক্তি বিভাগ থেকে তিনি বিএসসি (অনার্স) ও এমএসসি ডিগ্রি অর্জন করেন। পরবর্তী সময়ে বাংলাদেশ প্রকৌশল বিশ্ববিদ্যালয় (বুয়েট) থেকে ২০০৮ সালে রসায়নে এম.ফিল ডিগ্রি লাভ করেন। এ ছাড়া তিনি রসায়নে ডক্টরাল পর্যায়ের গবেষণাকাজ শুরু করলেও তা সম্পন্ন করেননি।
তাঁর শিক্ষাজীবনের প্রাথমিক ও মাধ্যমিক পর্যায়ও নিজ এলাকার শিক্ষাপ্রতিষ্ঠানকে ঘিরে গড়ে উঠেছে। তিনি ১৯৯৪ সালে রামকৃষ্ণপুর কলেজ থেকে এইচএসসি এবং ১৯৯২ সালে রামকৃষ্ণপুর কে.কে.আর.কে উচ্চ বিদ্যালয় থেকে এসএসসি সম্পন্ন করেন।
বিজ্ঞানের মৌলিক শিক্ষা ও গবেষণার অভিজ্ঞতা তাঁর চিন্তাভাবনায় বিশ্লেষণধর্মিতা, যুক্তিনিষ্ঠতা এবং অনুসন্ধিৎসু দৃষ্টিভঙ্গি গড়ে তুলতে সহায়ক হয়েছে।
সামাজিক ও সাংগঠনিক সম্পৃক্ততা
সামাজিক উন্নয়ন ও সংগঠন পরিচালনায় তাঁর রয়েছে উল্লেখযোগ্য অভিজ্ঞতা। তিনি ২০০৬ থেকে ২০১২ সাল পর্যন্ত সিভিল সোসাইটি ফাউন্ডেশনের সভাপতি হিসেবে দায়িত্ব পালন করেন।
তিনি ঢাকা ইউনিভার্সিটি ফ্রেন্ডস অ্যালায়েন্স (DUFA)-এর একজন আজীবন সদস্য। সংগঠনটির ২০২৭–২০২৮ মেয়াদের কার্যনির্বাহী কমিটিতে ঢাকা বিশ্ববিদ্যালয়ের ফলিত রসায়ন ও রাসায়নিক প্রযুক্তি বিভাগের সাবজেক্ট রিপ্রেজেন্টেটিভ হিসেবে দায়িত্ব পালন করছেন।
বর্তমানে IQRA Welfare Foundation-এর সম্পাদক হিসেবে তিনি মানবিক সহায়তা, সামাজিক কল্যাণ এবং সুবিধাবঞ্চিত মানুষের পাশে দাঁড়ানোর বিভিন্ন উদ্যোগের সঙ্গে সম্পৃক্ত রয়েছেন। তাঁর বিশ্বাস, সংগঠিত উদ্যোগ, পারস্পরিক সহযোগিতা এবং মানবিক মূল্যবোধের চর্চার মাধ্যমে সমাজে টেকসই ইতিবাচক পরিবর্তন আনা সম্ভব।
জ্ঞানচর্চা ও অনলাইন কার্যক্রম
কর্মজীবনের পাশাপাশি কুরআনভিত্তিক জ্ঞানচর্চা, ইসলাম ও বিজ্ঞান, নৈতিকতা এবং সমকালীন জীবনবোধ নিয়ে তাঁর বিশেষ আগ্রহ রয়েছে। এই আগ্রহের ধারাবাহিকতায় তিনি 'Quranic Insights' নামে একটি ইউটিউব চ্যানেল ও ফেসবুক পেজ পরিচালনা করছেন। এসব মাধ্যমে কুরআনের শিক্ষা, জীবনঘনিষ্ঠ উপলব্ধি এবং জ্ঞানভিত্তিক আলোচনা সাধারণ মানুষের কাছে সহজ ও বোধগম্যভাবে তুলে ধরার চেষ্টা করেন।
`,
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
      en: "Professor Mohammad Abid Mia",
      bn: "প্রফেসর মোহাম্মদ আবিদ মিয়া",
    },
    bio: {
      en: `BA (Honours) MA (English), Jagannath University,
      Associate Professor, Department of English, Dania College, Jatrabari, Dhaka-1236`,
      bn: "বিএ(সম্মান), এমএ (ইংরেজি), জগন্নাথ বিশ্ববিদ্যালয়, সহযোগী অধ্যাপক, ইংরেজি বিভাগ, দানিয়া কলেজ, যাত্রাবাড়ী, ঢাকা-১২৩৬",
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
      en: " Associate Professor,Department of Economics, Brindaban Government College, Habiganj .24th BCS (General Education) SSC (1993)(10th Board Stand)Ramkrishnapur KKRK High School ,Homna, Cumilla ,HSC (1995) Dhaka Residential Model College, Dhaka. BSS ( Honours ), Economics,Dhaka University(1999) .MSS(Economics) Dhaka University (2000).M Ed(Open University)",
      bn: "মোহাম্মদ তৌহিদুল ইসলাম ২৪তম বিসিএস (সাধারণ শিক্ষা) ক্যাডারের একজন কর্মকর্তা। তিনি বর্তমানে হবিগঞ্জের বৃন্দাবন সরকারি কলেজের অর্থনীতি বিভাগের সহযোগী অধ্যাপক হিসেবে কর্মরত রয়েছেন। তিনি ১৯৯৩ সালে কুমিল্লার হোমনার রামকৃষ্ণপুর কে.কে.আর.কে. উচ্চ বিদ্যালয় থেকে এসএসসি পরীক্ষায় অংশগ্রহণ করে দশম স্থান অর্জন করেন এবং ১৯৯৫ সালে ঢাকা রেসিডেনশিয়াল মডেল কলেজ থেকে এইচএসসি সম্পন্ন করেন। পরবর্তীতে তিনি ঢাকা বিশ্ববিদ্যালয়ের অর্থনীতি বিভাগ থেকে ১৯৯৯ সালে বিএসএস (সম্মান) এবং ২০০০ সালে এমএসএস ডিগ্রি অর্জন করেন। এ ছাড়া তিনি বাংলাদেশ উন্মুক্ত বিশ্ববিদ্যালয় থেকে এমএড ডিগ্রি লাভ করেন। শিক্ষা ও পেশাগত জীবনে অর্জিত অভিজ্ঞতার মাধ্যমে তিনি শিক্ষাদান, জ্ঞানচর্চা এবং শিক্ষার্থীদের একাডেমিক ও নৈতিক বিকাশে অবদান রেখে চলেছেন।",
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
      en: `MBBS (SMC), BCS
FCPS (Medicine)
Assistant Professor (Medicine)
Mugda Medical College & Hospital 
Dhaka`,
      bn: `এমবিবিএস (এসএমসি), বিসিএস
এফসিপিএস (মেডিসিন)
সহকারী অধ্যাপক (মেডিসিন)
মুগদা মেডিকেল কলেজ ও হাসপাতাল, ঢাকা।`,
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
