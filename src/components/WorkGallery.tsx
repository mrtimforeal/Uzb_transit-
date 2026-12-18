"use client";

import Image from "next/image";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Expand, X } from "lucide-react";
import { work, type WorkKey } from "@/config/images";
import type { Locale } from "@/i18n/config";
import type { Dictionary } from "@/i18n/dictionaries/pt";

/**
 * Uniform grid of real job photos. Clicking a tile opens the full,
 * uncropped photo in a native <dialog> (Esc / arrows / swipe-free buttons).
 */
export function WorkGallery({
  locale,
  labels,
  photos,
  variant = "grid",
}: {
  locale: Locale;
  labels: Dictionary["common"]["gallery"];
  photos: readonly WorkKey[];
  variant?: "grid" | "strip";
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [index, setIndex] = useState<number | null>(null);

  const open = (i: number) => {
    setIndex(i);
    dialogRef.current?.showModal();
  };
  const close = () => dialogRef.current?.close();
  const step = useCallback((d: number) => setIndex((i) => (i === null ? i : (i + d + photos.length) % photos.length)), [photos.length]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight") step(1);
      if (e.key === "ArrowLeft") step(-1);
    };
    const onClose = () => setIndex(null);
    dialog.addEventListener("keydown", onKey);
    dialog.addEventListener("close", onClose);
    return () => {
      dialog.removeEventListener("keydown", onKey);
      dialog.removeEventListener("close", onClose);
    };
  }, [step]);

  const cols =
    variant === "strip"
      ? photos.length === 2
        ? "grid-cols-2"
        : "grid-cols-2 sm:grid-cols-3"
      : "grid-cols-2 lg:grid-cols-4";
  const current = index === null ? null : work[photos[index]];

  return (
    <>
      <ul className={`grid gap-2 sm:gap-3 ${cols}`}>
        {photos.map((key, i) => {
          const p = work[key];
          // On the 3-up strip, the third photo is hidden on phones to keep a tidy 2-column row.
          const hide = variant === "strip" && photos.length === 3 && i === 2 ? "hidden sm:block" : "";
          return (
            <li key={key} className={hide}>
              <button
                type="button"
                onClick={() => open(i)}
                aria-label={`${labels.open}: ${p.alt[locale]}`}
                className={`group relative block w-full ${variant === "strip" ? "aspect-[4/5] sm:aspect-[5/4]" : "aspect-[4/5]"} overflow-hidden bg-navy-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent`}
              >
                <Image
                  src={p.src}
                  alt={p.alt[locale]}
                  width={p.width}
                  height={p.height}
                  sizes={variant === "strip" ? "(min-width: 640px) 33vw, 50vw" : "(min-width: 1024px) 25vw, 50vw"}
                  style={p.position ? { objectPosition: p.position } : undefined}
                  className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.04]"
                />
                <span aria-hidden className="absolute inset-0 bg-navy-950/0 transition-colors group-hover:bg-navy-950/25" />
                <Expand aria-hidden className="absolute right-3 bottom-3 size-5 text-white opacity-0 drop-shadow transition-opacity group-hover:opacity-100" />
              </button>
            </li>
          );
        })}
      </ul>

      <dialog
        ref={dialogRef}
        aria-label={current?.alt[locale]}
        onClick={(e) => e.target === e.currentTarget && close()}
        className="m-auto max-h-none max-w-none bg-transparent p-0 backdrop:bg-navy-950/90"
      >
        {current && (
          <figure className="flex flex-col items-center">
            <Image
              key={current.src}
              src={current.src}
              alt={current.alt[locale]}
              width={current.width}
              height={current.height}
              sizes="90vw"
              className="h-auto max-h-[80svh] w-auto max-w-[92vw] object-contain"
            />
            <figcaption className="mt-3 max-w-[92vw] text-center text-sm text-navy-100">
              {current.alt[locale]} <span className="ml-2 text-navy-300 tabular-nums">{(index ?? 0) + 1}/{photos.length}</span>
            </figcaption>
          </figure>
        )}
        <button type="button" onClick={close} aria-label={labels.close} className="fixed top-4 right-4 flex size-11 items-center justify-center bg-white/10 text-white hover:bg-white/20">
          <X className="size-6" aria-hidden />
        </button>
        {photos.length > 1 && (
          <>
            <button type="button" onClick={() => step(-1)} aria-label={labels.prev} className="fixed top-1/2 left-3 flex size-11 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/20">
              <ChevronLeft className="size-6" aria-hidden />
            </button>
            <button type="button" onClick={() => step(1)} aria-label={labels.next} className="fixed top-1/2 right-3 flex size-11 -translate-y-1/2 items-center justify-center bg-white/10 text-white hover:bg-white/20">
              <ChevronRight className="size-6" aria-hidden />
            </button>
          </>
        )}
      </dialog>
    </>
  );
}
