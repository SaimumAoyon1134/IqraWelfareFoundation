import { en } from "./en";
import { bn } from "./bn";
import type { Language } from "@/types";
import type { Translation } from "./en";

export const dictionaries: Record<Language, Translation> = { en, bn };
