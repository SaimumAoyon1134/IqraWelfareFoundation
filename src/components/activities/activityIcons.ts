import { Building2, GraduationCap, HandCoins, LifeBuoy, Megaphone, Shirt, Stethoscope, UtensilsCrossed, type LucideIcon } from "lucide-react";
import type { ActivityIcon } from "@/types/content";

export const ACTIVITY_ICONS: Record<ActivityIcon, LucideIcon> = {
  education: GraduationCap,
  medical: Stethoscope,
  food: UtensilsCrossed,
  poverty: HandCoins,
  disaster: LifeBuoy,
  community: Building2,
  winter: Shirt,
  awareness: Megaphone,
};
