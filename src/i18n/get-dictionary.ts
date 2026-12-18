import "server-only";
import type { Locale } from "./config";
import { pt, type Dictionary } from "./dictionaries/pt";
import { en } from "./dictionaries/en";
import { ru } from "./dictionaries/ru";

const dictionaries: Record<Locale, Dictionary> = { pt, en, ru };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}

export type { Dictionary };
