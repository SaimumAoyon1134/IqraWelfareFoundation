import type { ComponentType } from "react";
import type { AyahIllustration } from "@/data/quranAyat";
import { DayNightScene } from "./DayNightScene";
import { GiftScene } from "./GiftScene";
import { HeartScene } from "./HeartScene";
import { HourglassScene } from "./HourglassScene";
import { RingsScene } from "./RingsScene";
import { SeedScene } from "./SeedScene";
import { ShieldScene } from "./ShieldScene";

export const ILLUSTRATIONS: Record<AyahIllustration, ComponentType> = {
  seed: SeedScene,
  heart: HeartScene,
  shield: ShieldScene,
  dayNight: DayNightScene,
  gift: GiftScene,
  rings: RingsScene,
  hourglass: HourglassScene,
};
