import Link from "next/link";
import { pt } from "@/i18n/dictionaries/pt";
import { en } from "@/i18n/dictionaries/en";
import { ru } from "@/i18n/dictionaries/ru";

// not-found receives no route params, so the message is shown in all three languages.
const all = [
  { lang: "pt", d: pt },
  { lang: "en", d: en },
  { lang: "ru", d: ru },
] as const;

export default function NotFound() {
  return (
    <section className="bg-navy-900 text-white">
      <div className="container-x py-24 sm:py-32">
        <p className="font-display text-7xl font-extrabold text-accent">404</p>
        <div className="mt-10 grid gap-10 md:grid-cols-3">
          {all.map(({ lang, d }) => (
            <div key={lang} lang={lang} className="border-t border-white/15 pt-6">
              <h1 className="text-2xl font-bold">{d.common.notFound.title}</h1>
              <p className="mt-3 text-navy-200">{d.common.notFound.text}</p>
              <Link href={`/${lang}`} className="btn-primary mt-6 !min-h-11 !text-sm">
                {d.common.notFound.back}
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
