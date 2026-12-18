// Builds the logo variants from the original artwork.
// Usage: node scripts/build-logo.mjs <logo.png|webp>
//  public/brand/logo-<hash>.png        trimmed logo for light backgrounds
//  public/brand/logo-light-<hash>.png  navy and white swapped, for dark backgrounds
//  src/config/brand.json               their paths and size (hash in the name = no stale caches)
//  src/app/icon.png, src/app/apple-icon.png  the truck, as favicon / home-screen icon
import sharp from "sharp";
import { createHash } from "node:crypto";
import { readdirSync, rmSync, writeFileSync } from "node:fs";

const save = async (buf, name) => {
  const file = `/brand/${name}-${createHash("sha1").update(buf).digest("hex").slice(0, 8)}.png`;
  writeFileSync(`public${file}`, buf);
  return file;
};
for (const f of readdirSync("public/brand")) rmSync(`public/brand/${f}`);

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/build-logo.mjs <file>");

const trimmed = await sharp(src).trim({ threshold: 1 }).png().toBuffer();
const meta = await sharp(trimmed).metadata();
const logoBuf = await sharp(trimmed).resize({ width: 900 }).png({ compressionLevel: 9 }).toBuffer();
const logo = await save(logoBuf, "logo");
const { width, height } = await sharp(logoBuf).metadata();

// Swap navy <-> white (keep orange) so the logo reads on the navy footer.
const { data, info } = await sharp(trimmed).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
const navy = [10, 26, 51];
for (let i = 0; i < data.length; i += 4) {
  const [r, g, b] = [data[i], data[i + 1], data[i + 2]];
  if (r > b + 60 && r > 150) continue; // orange
  const l = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  const t = Math.min(1, Math.max(0, (l - 30) / 210)); // 0 = navy, 1 = white
  data[i] = Math.round(255 + (navy[0] - 255) * t);
  data[i + 1] = Math.round(255 + (navy[1] - 255) * t);
  data[i + 2] = Math.round(255 + (navy[2] - 255) * t);
}
const logoLight = await save(await sharp(data, { raw: info }).resize({ width: 900 }).png({ compressionLevel: 9 }).toBuffer(), "logo-light");
writeFileSync("src/config/brand.json", JSON.stringify({ logo, logoLight, width, height }, null, 2) + "\n");

// Truck only, centred on a white rounded square.
// Crop box measured on the 2000×683 UZBETRANSIT artwork (adjust if the artwork changes).
const truck = await sharp(src)
  .extract({ left: 60, top: 160, width: 550, height: 345 })
  .resize({ width: 400, height: 400, fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
  .png()
  .toBuffer();
const plate = Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512"><rect width="512" height="512" rx="96" fill="#ffffff"/></svg>`);
const icon = await sharp(plate).composite([{ input: truck, top: 56, left: 56 }]).png().toBuffer();
await sharp(icon).resize(64).toFile("src/app/icon.png");
await sharp(icon).resize(180).flatten({ background: "#ffffff" }).toFile("src/app/apple-icon.png");
console.log("trimmed", meta.width, meta.height);
