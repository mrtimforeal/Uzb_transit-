import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { images, type ImageKey, type SiteImageDef } from "@/config/images";

export function SectionHeading({
  eyebrow,
  title,
  lead,
  light = false,
  align = "left",
  as: Tag = "h2",
}: {
  eyebrow?: string;
  title: string;
  lead?: string;
  light?: boolean;
  align?: "left" | "center";
  as?: "h1" | "h2";
}) {
  return (
    <div className={align === "center" ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <Tag className={`mt-4 text-[2rem] leading-[1.1] font-bold sm:text-[2.5rem] ${light ? "text-white" : "text-ink"}`}>{title}</Tag>
      {lead && <p className={`mt-5 text-lg leading-relaxed ${light ? "text-navy-200" : "text-muted"}`}>{lead}</p>}
    </div>
  );
}

export function SiteImage({
  name,
  alt,
  className,
  priority = false,
  sizes = "(min-width: 1024px) 50vw, 100vw",
}: {
  name: ImageKey;
  alt: string;
  className?: string;
  priority?: boolean;
  sizes?: string;
}) {
  const img: SiteImageDef = images[name];
  return (
    <Image
      src={img.src}
      alt={alt}
      width={img.width}
      height={img.height}
      priority={priority}
      sizes={sizes}
      unoptimized={img.src.endsWith(".svg")}
      style={img.position ? { objectPosition: img.position } : undefined}
      className={`h-full w-full object-cover ${className ?? ""}`}
    />
  );
}

export function Breadcrumbs({ items }: { items: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="text-sm text-navy-200">
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((item, i) => (
          <li key={item.label} className="flex items-center gap-1.5">
            {i > 0 && <ChevronRight className="size-3.5 opacity-60" aria-hidden />}
            {item.href ? (
              <Link href={item.href} className="hover:text-white">
                {item.label}
              </Link>
            ) : (
              <span aria-current="page" className="text-white">
                {item.label}
              </span>
            )}
          </li>
        ))}
      </ol>
    </nav>
  );
}

export function JsonLd({ data }: { data: object }) {
  return (
    <script
      type="application/ld+json"
      // JSON.stringify output with "<" escaped so it can never close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}

export function CheckList({ items, light = false }: { items: string[]; light?: boolean }) {
  return (
    <ul className="grid gap-3">
      {items.map((t) => (
        <li key={t} className={`flex gap-3 ${light ? "text-navy-200" : "text-ink"}`}>
          <span className="mt-2 block size-1.5 shrink-0 bg-accent" aria-hidden />
          <span>{t}</span>
        </li>
      ))}
    </ul>
  );
}

export function Section({ children, className = "", id, tone = "white" }: { children: ReactNode; className?: string; id?: string; tone?: "white" | "mist" | "navy" }) {
  const bg = tone === "mist" ? "bg-mist" : tone === "navy" ? "bg-navy-900 text-white" : "bg-white";
  return (
    <section id={id} className={`${bg} py-20 sm:py-24 lg:py-28 ${className}`}>
      <div className="container-x">{children}</div>
    </section>
  );
}
