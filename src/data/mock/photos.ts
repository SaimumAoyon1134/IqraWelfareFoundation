import { placeholderImage } from "@/utils/placeholder";
import { formatNumber } from "@/utils/format";
import type { GalleryPhoto, PhotoCategory } from "@/types/content";
import img from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image.png";
import img1 from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image copy.png";
import img2 from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image copy 2.png";
import img3 from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image copy 3.png";
import img4 from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image copy 4.png";
import img5 from "/Users/saimumislam/Downloads/iqra-welfare-foundation foundation/src/data/image/foundationActivityImg/image copy 5.png";
type Tone = "green" | "gold" | "mist";
const SPEC: [PhotoCategory, number, number, Tone][] = [
  ["relief", 1200, 800, "green"], ["relief", 800, 1100, "gold"], ["relief", 900, 900, "mist"],
  ["relief", 1200, 800, "gold"], ["community", 800, 1100, "mist"], ["community", 1200, 800, "green"],

];
const IMAGES = [
  img,
  img1,
  img2,
  img3,
  img4,
  img5,
] as const;

export const PHOTOS: GalleryPhoto[] = SPEC.map(
  ([category, width, height, tone], i) => {
    const image = IMAGES[i];

    if (!image) {
      throw new Error(`Missing gallery image at index ${i}`);
    }

    return {
      id: `p${i + 1}`,
      src: image,
      alt: {
        en: `Iqra Welfare Foundation activity ${i + 1}`,
        bn: `ইকরা ওয়েলফেয়ার ফাউন্ডেশনের কার্যক্রম ${formatNumber(i + 1, "bn")}`,
      },
      category,
      width,
      height,
      isSample: false,
    };
  }
);