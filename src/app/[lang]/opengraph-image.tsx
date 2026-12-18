import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import brand from "@/config/brand.json";

// Brand share image used by every page (the photos are portrait, so they
// don't suit the 1200×630 social preview).
// Text stays Latin-only so the default OG font renders it in every locale.
export const alt = "UZBETRANSIT TRANSPORTES LDA — Lisboa";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const logo = await readFile(path.join(/*turbopackIgnore: true*/ process.cwd(), "public", brand.logoLight));
  const logoSrc = `data:image/png;base64,${logo.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: "#0a1a33", padding: 72, color: "white" }}>
        {/* eslint-disable-next-line @next/next/no-img-element -- ImageResponse needs a plain img */}
        <img src={logoSrc} width={460} height={Math.round((460 * brand.height) / brand.width)} alt="" style={{ marginLeft: -8 }} />
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ width: 96, height: 8, background: "#f26a1b", marginBottom: 32 }} />
          <div style={{ fontSize: 64, fontWeight: 800, lineHeight: 1.05, maxWidth: 950 }}>Transportes, Mudanças e Logística em Lisboa</div>
          <div style={{ fontSize: 28, marginTop: 24, color: "#c3cedd" }}>Mudanças · Entregas · Recolha de entulho</div>
        </div>
      </div>
    ),
    size,
  );
}
