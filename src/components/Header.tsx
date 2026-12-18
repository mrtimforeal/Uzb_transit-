"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ChevronDown, Globe, Menu, Phone, X } from "lucide-react";
import { href, localeMeta, locales, servicePageKeys, switchLocalePath, type Locale, type ServiceKey } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";
import { hasPhone, site } from "@/config/site";
import { ContactLink } from "./ContactLink";
import { Logo, WhatsAppIcon, serviceIcons } from "./icons";

type Props = {
  locale: Locale;
  common: Dictionary["common"];
  services: Record<ServiceKey, { name: string; short: string }>;
};

function setLocaleCookie(l: Locale) {
  document.cookie = `NEXT_LOCALE=${l}; path=/; max-age=31536000; samesite=lax`;
}

export function Header({ locale, common, services }: Props) {
  const pathname = usePathname() ?? `/${locale}`;
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const servicesRef = useRef<HTMLDivElement>(null);
  const langRef = useRef<HTMLDivElement>(null);

  // Close menus on navigation (state adjusted during render, not in an effect).
  const [lastPath, setLastPath] = useState(pathname);
  if (lastPath !== pathname) {
    setLastPath(pathname);
    setOpen(false);
    setServicesOpen(false);
    setLangOpen(false);
  }

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (servicesRef.current && !servicesRef.current.contains(e.target as Node)) setServicesOpen(false);
      if (langRef.current && !langRef.current.contains(e.target as Node)) setLangOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setServicesOpen(false);
        setLangOpen(false);
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const isActive = (p: string) => pathname === p;
  const serviceActive = servicePageKeys.some((k) => pathname === href(locale, k));
  const navLink = (active: boolean) =>
    `relative py-2 text-[0.95rem] font-medium transition-colors hover:text-accent ${active ? "text-ink after:absolute after:inset-x-0 after:-bottom-[1.4rem] after:h-0.5 after:bg-accent" : "text-ink/80"}`;

  return (
    <header className={`sticky top-0 z-40 bg-white transition-shadow ${scrolled ? "shadow-[0_1px_0_0_var(--color-line),0_8px_24px_-12px_rgba(10,26,51,0.18)]" : "shadow-[0_1px_0_0_var(--color-line)]"}`}>
      {/* Utility bar (desktop) */}
      <div className="hidden bg-navy-900 text-[0.8rem] text-navy-200 lg:block">
        <div className="container-x flex h-9 items-center justify-between">
          <p className="flex items-center gap-5">
            <span>{common.trust[1]}</span>
            <span className="h-3 w-px bg-white/15" />
            <span>{site.address.street}, {site.address.postalCode} {site.address.city}</span>
          </p>
          <div className="flex items-center gap-5">
            <ContactLink kind="phone" locale={locale} source="header_top" className="flex items-center gap-2 text-white hover:text-accent">
              <Phone className="size-3.5" aria-hidden />
              {hasPhone ? site.contact.phoneDisplay : common.labels.phone}
            </ContactLink>
            <ContactLink kind="whatsapp" locale={locale} source="header_top" message={common.whatsappMessage} className="flex items-center gap-2 text-white hover:text-whatsapp">
              <WhatsAppIcon className="size-3.5" />
              WhatsApp
            </ContactLink>
          </div>
        </div>
      </div>

      <div className="container-x flex h-[4.5rem] items-center justify-between gap-3 sm:gap-6">
        <Link href={href(locale, "home")} aria-label={`${site.brandName} — ${common.nav.home}`} className="shrink-0">
          <Logo />
        </Link>

        <nav aria-label="Principal" className="hidden items-center gap-8 lg:flex">
          <Link href={href(locale, "home")} className={navLink(isActive(href(locale, "home")))}>
            {common.nav.home}
          </Link>
          <div ref={servicesRef} className="relative">
            <button
              type="button"
              className={`${navLink(serviceActive)} flex items-center gap-1`}
              aria-expanded={servicesOpen}
              aria-haspopup="true"
              onClick={() => setServicesOpen((v) => !v)}
            >
              {common.nav.services}
              <ChevronDown className={`size-4 transition-transform ${servicesOpen ? "rotate-180" : ""}`} aria-hidden />
            </button>
            {servicesOpen && (
              <div className="absolute top-full left-1/2 mt-5 w-[34rem] -translate-x-1/2 border border-line bg-white p-2 shadow-xl shadow-navy-900/10">
                <ul className="grid grid-cols-2 gap-1">
                  {servicePageKeys.map((k) => {
                    const Icon = serviceIcons[k];
                    return (
                      <li key={k}>
                        <Link href={href(locale, k)} className="group flex gap-3 p-3 transition-colors hover:bg-mist">
                          <Icon className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden />
                          <span>
                            <span className="block font-semibold text-ink group-hover:text-accent">{services[k].name}</span>
                            <span className="mt-1 block text-[0.82rem] leading-snug text-muted">{services[k].short}</span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              </div>
            )}
          </div>
          <Link href={href(locale, "about")} className={navLink(isActive(href(locale, "about")))}>
            {common.nav.about}
          </Link>
          <Link href={href(locale, "contact")} className={navLink(isActive(href(locale, "contact")))}>
            {common.nav.contact}
          </Link>
        </nav>

        <div className="flex items-center gap-0.5 sm:gap-3">
          <div ref={langRef} className="relative">
            <button
              type="button"
              className="flex h-11 items-center gap-1.5 px-1.5 text-sm font-semibold text-ink/80 hover:text-ink sm:px-2"
              aria-label={common.languageLabel}
              aria-expanded={langOpen}
              onClick={() => setLangOpen((v) => !v)}
            >
              <Globe className="hidden size-4 min-[380px]:block" aria-hidden />
              {localeMeta[locale].short}
              <ChevronDown className="size-3.5" aria-hidden />
            </button>
            {langOpen && (
              <ul className="absolute top-full right-0 mt-2 w-44 border border-line bg-white py-1 shadow-xl shadow-navy-900/10">
                {locales.map((l) => (
                  <li key={l}>
                    <Link
                      href={switchLocalePath(pathname, l)}
                      hrefLang={localeMeta[l].htmlLang}
                      lang={localeMeta[l].htmlLang}
                      onClick={() => setLocaleCookie(l)}
                      className={`flex items-center justify-between px-4 py-2.5 text-sm hover:bg-mist ${l === locale ? "font-semibold text-accent" : "text-ink"}`}
                      aria-current={l === locale ? "true" : undefined}
                    >
                      {localeMeta[l].label}
                      <span className="text-xs text-muted">{localeMeta[l].short}</span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <ContactLink kind="quote" locale={locale} source="header" className="btn-primary hidden !min-h-11 !px-5 !text-[0.85rem] sm:inline-flex">
            {common.cta.quote}
          </ContactLink>

          <button
            type="button"
            className="flex size-11 items-center justify-center text-ink lg:hidden"
            aria-label={open ? common.menuClose : common.menuOpen}
            aria-expanded={open}
            aria-controls="mobile-menu"
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="size-6" /> : <Menu className="size-6" />}
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-white lg:hidden">
          <nav aria-label="Mobile" className="container-x flex flex-col py-4">
            <Link href={href(locale, "home")} className="border-b border-line py-4 text-lg font-semibold">
              {common.nav.home}
            </Link>
            <p className="pt-5 pb-2 text-xs font-semibold tracking-[0.16em] text-muted uppercase">{common.nav.services}</p>
            {servicePageKeys.map((k) => {
              const Icon = serviceIcons[k];
              return (
                <Link key={k} href={href(locale, k)} className="flex items-center gap-3 py-3 text-[1.05rem] font-medium">
                  <Icon className="size-5 text-accent" aria-hidden />
                  {services[k].name}
                </Link>
              );
            })}
            <Link href={href(locale, "about")} className="mt-3 border-y border-line py-4 text-lg font-semibold">
              {common.nav.about}
            </Link>
            <Link href={href(locale, "contact")} className="border-b border-line py-4 text-lg font-semibold">
              {common.nav.contact}
            </Link>
            <div className="mt-6 grid gap-3">
              <ContactLink kind="quote" locale={locale} source="mobile_menu" className="btn-primary w-full">
                {common.cta.quote}
              </ContactLink>
              <ContactLink kind="whatsapp" locale={locale} source="mobile_menu" message={common.whatsappMessage} className="btn-whatsapp w-full">
                <WhatsAppIcon /> {common.cta.whatsapp}
              </ContactLink>
              <ContactLink kind="phone" locale={locale} source="mobile_menu" className="btn-outline w-full">
                <Phone className="size-5" aria-hidden /> {common.cta.call}
              </ContactLink>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
