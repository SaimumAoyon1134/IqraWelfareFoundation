import type { NewsItem } from "@/types/content";
import oldPeopleHelping from "@/data/image/foundationActivityImg/image copy 5.png";
import activityBegun from "@/data/image/foundationActivityImg/image copy 2.png";
import winterclothes from "@/data/image/activites/WinterCloths.png"
const BODY = {
  en: [
    "This is placeholder content. Replace it with the full text of an official story, announcement or event description.",
    "Add details such as who is involved, what happened or will happen, and how people can take part.",
  ],
  bn: [
    "এটি নমুনা কনটেন্ট। এখানে অফিসিয়াল খবর, ঘোষণা বা ইভেন্টের পূর্ণ বিবরণ দিন।",
    "কারা জড়িত, কী ঘটেছে বা ঘটবে এবং মানুষ কীভাবে অংশ নিতে পারে, এসব তথ্য যোগ করুন।",
  ],
};
const VENUE = { en: "Venue to be announced", bn: "স্থান ঘোষণা করা হবে" };

/** SAMPLE items so layouts and filters can be reviewed. Replace with official news and remove `isSample`. */
export const NEWS: NewsItem[] = [
  {
    id: "n1",
    slug: "details",
    category: "event",
    isSample: false,
    date: "2026-11-28",
    image: oldPeopleHelping,
    body: BODY,
    title: {
      en: "Let Us Do Something for the Welfare of Humanity",
      bn: "চলুন মানবতার কল‍্যানে কিছু করি",
    },
    excerpt: {
      en: `Yesterday, I went to the Shahjalal Dargah Mosque in Sylhet to offer Friday prayers. As I was leaving the mosque, I encountered an elderly man. I had first met him the previous night in front of the Dargah Gate. He had approached me asking for help. Seeing his condition, I felt deeply moved by compassion. I asked him, “How old are you? Why are you begging at this stage of your life?” He replied that he was 105 years old. I had initially assumed that he was over 90. When I asked about his family, he told me that he had no sons and had two daughters, both of whom were married. His two sons-in-law worked as agricultural labourers. He had no house of his own and lived with his wife at one of his daughters’ homes. However, their financial circumstances were not particularly good either. As a result, he occasionally travelled from Sunamganj to Sylhet to beg for financial assistance. With tears in his voice, he told me that he would never come to Sylhet again. He was finding it increasingly difficult to do so. His body had become frail with age, his strength had diminished, and he could barely walk. At night, he had to sleep on the pavement without any bedding or proper shelter. He even showed me the place where he spent his nights on the footpath. My heart sank. I asked him whether he had eaten anything that night. He replied that he had eaten only a little in the afternoon and had nothing for dinner. I took him to a nearby restaurant and arranged some food for him. As I reflected on his circumstances, I felt a deep responsibility to do something meaningful for people like him. I realised that we needed to do more than offer occasional individual assistance. It was from these very thoughts that the idea of Iqra Welfare Foundation was born. Establishing an organisation dedicated to serving neglected, underprivileged, impoverished, and homeless people had been a long-cherished dream of mine. I had always tried to support such people personally, but my individual capacity was limited. No matter how strong one’s desire to help may be, one’s resources are not always sufficient. I began thinking about how I could involve more people in this noble cause. Through our collective efforts, we could make a meaningful contribution to the service of humanity. When I shared this idea with my younger brother, Oliullah, he embraced it wholeheartedly. He immediately assured me, “Brother, I am with you.” Without wasting any time, he started taking initiatives and created a group. We invited many people from our circle to join, and their response exceeded our expectations. Thus began the journey of Iqra Welfare Foundation. We are now working on preparing the foundation’s constitution. Oliullah took responsibility for this important task. The foundation also needs to be registered with the Department of Social Services, and a bank account must be opened in its name. Abu Sayeed, who works in Sylhet, came forward and assured me, “Brother, I am with you.” My younger brother Tofazzal, from Italy, also showed tremendous enthusiasm. When I asked him how much he would contribute, he simply replied, “Brother, you can write down whatever amount you think is appropriate. I was genuinely surprised. When I approached another younger brother, Faisal Babu, he said, “Brother, just tell me the amount.” I asked him how I could possibly decide his contribution for him. He replied, “Whatever amount you tell me, that is what I will contribute.” Their generosity deeply inspired and moved me. I realised that humanity and compassion have not disappeared from our society. Sometimes, all that is needed is a little encouragement to awaken the humanitarian spirit within people. Gradually, the activities of the foundation began to take shape. Many people expressed their willingness to donate and support its initiatives. At that moment, I began to believe that, by the grace of Almighty Allah, our dream would one day become a reality. The Holy Quran strongly condemns those who neither help orphans, the needy, and the impoverished themselves nor encourage others to extend a helping hand to them. Therefore, serving humanity is not merely our individual responsibility; encouraging others to participate in humanitarian activities is equally important. Let us come together and take Iqra Welfare Foundation forward. Let us dedicate ourselves to serving humanity, each according to our individual abilities and circumstances. Let us contribute our time, efforts, financial resources, and sincere dedication to the welfare of humanity. Let us give our very best to bring hope, dignity, and relief to those who need it most. May Almighty Allah, through this noble endeavour, forgive our shortcomings, accept us as His sincere and devoted servants, and grant us a place in the eternal gardens of Paradise in the Hereafter. Together, let us make a difference in the lives of others.`,
      bn: `গতকাল গিয়েছিলাম সিলেট শাহজালাল দরগা মসজিদে জুমার নামাজ পড়তে। মসজিদ থেকে বেরোতেই দেখা হল সেই বৃদ্ধ লোকের সাথে। আগের দিন রাতে তার সাথে দেখা হয়েছিল দরগা গেইটের সামনে। আমার কাছে সাহায্য চাইল। দেখে খুব মায়া হল। জিজ্ঞেস করলাম আপনার বয়স কত হবে? এ বয়সে ভিক্ষা করছেন কেন? বলল তার বয়স এখন একশত পাঁচ বছর। আমার অনুমান ছিল নব্বই বছরের উর্ধ্বে হবে। পরিবারের কথা জানতে চাইলে বলল, তার কোনো ছেলে নেই। দুটি মেয়ে আছে। তাদের বিয়ে হয়ে গেছে। মেয়ের জামাই দুজনেই কৃষি কাজ করে। তার কোন বাড়ি ঘর নেই। মেয়ের বাড়িতে সে ও তার স্ত্রী থাকে। তাদেরও আর্থিক অবস্থা তেমন ভালো নয়। তাই মাঝে মাঝে সুনামগঞ্জ থেকে সিলেটে ভিক্ষা করতে আসে। কান্নাজড়িত কন্ঠে বলল, আর সিলেটে আসবে না। তার খুব কষ্ট হয়। বয়সের নুয়ে গেছে। শরীর দুর্বল। হাটাচলা করতে পারে না। রাতে থাকে ফুটপাতে। কোন বিছানা পত্র নেই। আমাকে ফুটপাতে কোথায় থাকে দেখাল। মনটা খুব খারাপ হয়ে গেল। জিজ্ঞেস করলাম রাতে কিছু খেয়েছে কিনা? বলল দুপুরে হালকা কিছু খেয়েছে। রাতে কিছু খায়নি। পাশেই হোটেলে নিয়ে গেলাম। কিছু নাস্তা করালাম। মনে মনে ভাবলাম তাদের জন্য কিছু করতে হবে। এসব ভাবনা  থেকেই জন্ম হল ইকরা ফাউন্ডেশনের। এটা আমার দীর্ঘদিনের লালিত স্বপ্ন। সমাজের অবহেলিত, দরিদ্র ও ছিন্নমুল মানুষের জন্য কিছু করা। ব‍্যক্তিগতভাবে তাদের জন্য কিছু করার চেষ্টা করে আসছি। কিন্তু আমার সাধ‍্য আর কতটুকু। সাধ থাকলেও সাধ‍্য নেই। ভাবলাম কিভাবে আরও বেশি লোককে এ কাজে যুক্ত করা যায়। সবার সম্মিলিত প্রচেষ্টায় কিছুটা হলেও আর্তমানবতার সেবায় কিছু করার চেষ্টা করা যাবে। ছোটভাই অলিউল্লাহকে বলতেই সে লুফে নিল। বলল ভাই আমি আছি আপনার সাথে। সে সাথে সাথে ঝাঁপিয়ে পড়ল। একটু গ্রুপ ক্রিয়েট করল। আমাদের পরিচিত অনেককে এই গ্রুপে এড করলাম। তারাও আশাতীত সাড়া দিল। সেই থেকে ইকরা ফাউন্ডেশনের যাত্রা শুরু।এখন গঠনতন্ত্র প্রণয়নের কাজ চলছে। অলি দায়িত্ব নিল। সমাজসেবা অধিদপ্তরে নিবন্ধন করতে হবে। ফাউন্ডেশনের নামে একটা ব‍্যাংক একাউন্ট খুলতে হবে। সিলেটে কর্মরত আবু সাঈদ এগিয়ে এল। বলল ভাই আমি আছি আপনার সাথে। ইটালী থেকে ছোটভাই তোফাজ্জল খুবই আগ্রহ দেখাল। তার নামে কত লিখব বলতেই বলল, ভাই আপনি যা মনে চায় লিখে নেন। আমি খুবই অবাক হলাম। আরেক ছোটভাই ফয়সাল বাবুকে বলতেই বলল, ভাই এমাউন্টটা আপনি বলেন। বললাম তোমার এমাউন্ট আমি বলব কেমনে? বলল আপনি যেটা বলবেই সেটাই। খুবই অনুপ্রাণিত হলাম। আবেগাপ্লুত হলাম। বুঝতে পারলাম মানবতা, মানবিক উপলব্ধি এখনও হারিয়ে যায় নি। শুধু দরকার একটু নাড়া দেওয়া।এভাবে ধীরে ধীরে ফাউন্ডেশনের কাজ এগিয়ে চলল। অনেকেই ফাউন্ডেশনে ডোনেট করার ঘোষণা দিল। এবার মনে মহান আল্লাহপাক আমাদের স্বপ্ন পূরণ করবেন। মহান আল্লাহ পবিত্র কোরআনে বলেছেন, যারা এতিম-মিসকিন-অসহায়-দরিদ্র লোককে নিজে সাহায্য করে না এবং অন‍্যকেও সাহায্য দানে উৎসাহিত করে না তাদের জন্য ধ্বংস। সুতরাং এটা শুধু আমাদের নিজেদের দায়িত্বের মধ্যে পড়ে না অন্যকে উৎসাহিত করাও আমাদের দায়িত্ব। আসুন সবাই মিলে আমরা ফাউন্ডেশনের কার্যক্রমকে এগিয়ে নেই। আর্তমানবতার সেবায় যে যার অবস্থান থেকে সাধ‍্যমত চেষ্টা করি। আমাদের সময়, শ্রম, অর্থ, ঘাম দিয়ে মানবতার কল‍্যানে সর্বোচ্চ আত্মনিয়োগ করি। এ উসিলায় মহান আল্লাহ পাক আমাদের ভুলত্রুটি ক্ষমা করবেন। আমাদের তাঁর একনিষ্ঠ বান্দা হিসেবে কবুল করবেন। পরকালে অনন্ত আনন্দলোকে জান্নাত কাননে আমাদের স্থান দিবেন।`,
    },
  },
  {
    id: "n2",
    slug: "details",
    category: "event",
    isSample: false,
    date: "2026-12-05",
    image: activityBegun,
    body: BODY,
    title: {
      en: "The activities of our foundation have officially begun.",
      bn: " আমাদের ফাউন্ডেশনের কার্যক্রম ইতোমধ্যে শুরু হয়ে গেছে।",
    },
    excerpt: {
      en: `Alhamdulillah! The activities of our foundation have officially begun. Insha’Allah, tomorrow we will distribute essential food and household supplies, worth BDT 2,000 each, to five orphaned and underprivileged families as a charitable contribution (Fi Sabilillah). The list of essential items we will provide to each family is as follows:

List of Distributed Essentials

Item	Quantity	Price (BDT)
Rice	10 kg	700 TK,
Soybean Oil	1 litre	220 TK,
Potatoes	5 kg	120 TK,
Onions	2 kg	120 TK,
Lentils	1 kg	150 TK,
Salt	1 kg	50 TK,
Turmeric Powder	200 g	150 TK,
Chilli Powder	250 g	150 TK,
Coriander Powder	250 g	150 TK,
Lux Soap	1 piece	100 TK,
Total		2,000 TK

Through this small initiative, we hope to bring some relief to families in need. May Almighty Allah accept our humble efforts, bless everyone who has contributed to this noble cause, and grant us the strength to continue serving humanity.
`,
      bn: `আলহামদুলিল্লাহ্। আমাদের ফাউন্ডেশনের কার্যক্রম ইতোমধ্যে শুরু হয়ে গেছে। ইনশাআল্লাহ আমরা আগামীকাল পাঁচটি এতিম ও দরিদ্র ফ‍্যামিলির প্রত‍্যেককে দুই হাজার টাকার নিত‍্য প্রয়োজনীয় ভোগ‍্যপণ‍্য ফিসাবিল্লাহ দেব। 

আমাদের প্রদত্ত ভোগ‍্যপণ‍্যের তালিকা নিম্নরূপঃ

১০ কেজি চাল- ৭০০ টাকা ,
১ লিটার তেল -২২০ টাকা,
আলু ৫ কেজি -১২০ টাকা,
পিয়াজ ২ কেজি -১২০ টাকা,
ডাল ১ কেজি -১৫০ টাকা,
লবন ১ কেজি -৫০ টাকা,
হলুদ ২০০ গ্রাম -১৫০ টাকা,
মরিচ ২৫০ গ্রাম -১৫০ টাকা,
ধনিয়া ২৫০ গ্রাম -১৫০ টাকা,
লাক্স সাবান- ১টি -১০০ টাকা,
সর্বমোট- ২০০০ টাকা`,
    },
  },
    {
    id: "n3",
    slug: "details",
    category: "announcement",
    isSample: false,
    date: "2026-12-19",
    image: winterclothes,
    body: BODY,
    title: {
      en: "The activities of our foundation have officially begun.",
      bn: "হাড়কাঁপানো শীতে আপনার একটুখানি সহযোগিতা বাঁচাতে পারে একটি প্রাণ!",
    },
    excerpt: {
      en:`Winter Clothing Distribution Campaign.Let Your Love Bring Warmth to Someone in Need This Winter. Through Iqra Welfare Foundation's Winter Clothing Distribution Campaign... Each elderly member of a family will receive:

- 1 high-quality winter blanket
- 1 winter hoodie
- 1 winter cap

Donation Information

Bank Account Details
- Bank: Shahjalal Islami Bank PLC
- Account Name: Mohammad Nazrul Islam & Mohammad Abu Sayeed
- bKash: 01323073675

This Winter, Let Your Love Bring Warmth to Another Family.`,
      bn:`ইকরা ওয়েলফেয়ার ফাউন্ডেশনের ‘শীতবস্ত্র বিতরণ কর্মসূচি’র মাধ্যমে দেশের প্রত্যন্ত অঞ্চলের সুবিধাবঞ্চিত অসহায় মানুষদের হাতে পৌঁছে যাবে শীতের উষ্ণতা। আমাদের এই মানবিক উদ্যোগকে আরও বড় পরিসরে ছড়িয়ে দিতে আপনার সহযোগিতা একান্ত প্রয়োজন। আজই এগিয়ে আসুন, ওদের শীতের রাতগুলো একটু নিরাপদ ও উষ্ণ করে তুলুন। শীতপ্রধান ২টি জেলার (কুমিল্লা ও সিলেট) শীতার্ত দরিদ্র পরিবারের মাঝে শীতবস্ত্র বিতরণের কাজ শুরু করেছে আপনাদের প্রিয় প্রতিষ্ঠান ইকরা ওয়েলফেয়ার  ফাউন্ডেশন। শীত এসে গেছে। শহুরে বিত্তবানদের মাঝে শীতকে বরণ করার আমেজ ও উৎসবও শুরু হয়ে গেছে। নতুন ঋতুকে বরণ করার এই আনন্দঘন মুহূর্তে আমাদের সেইসব অভাবী মানুষের কথা কি মনে পড়ছে, যাদের শীত নিবারণের পর্যাপ্ত পোশাক নেই, যাদের কাছে শীত এক আতঙ্কের ঋতু? এইসব দারিদ্র্যপীড়িত শীতার্ত জনগোষ্ঠীর কাছে শীতের পোশাক পৌঁছে দিতে কাজ করছে ইকরা ওয়েলফেয়ার ফাউন্ডেশন। একটি পরিবারের বয়োজ্যেষ্ঠ বৃদ্ধ/বৃদ্ধাকে দেয়া হচ্ছে ১ টি উন্নতমানের কম্বল, ১ টি শীতের হুডি, ১ টি শীতের টুপি ও এক মুঠো ভালোবাসা।প্যাকেজের মূল্য মাত্র ১০০০ টাকা। মাত্র ১০০০ টাকা দান করে আপনি একটি পরিবারের শীত নিবারণের দায়িত্ব নিতে পারেন। এছাড়া এ খাতে যে কোনো পরিমাণ টাকা দান করা যাবে।

ব্যাংক অ্যাকাউন্টঃ
ব্যাংক: Shahjalal Islami Bank PLC
অ্যাকাউন্টের নাম: Mohammad Nazrul Islam & Mohammad Abu Sayeed
শাখা: Dorgah gate Branch, Sylhet
অ্যাকাউন্ট নম্বর: 190312100108802
Account Type:
Savings Account 
বিকাশ: 01323073675

এই শীতে আপনার ভালোবাসায় উষ্ণ হোক আরেকটি পরিবার।`,
    },
  },  
];
