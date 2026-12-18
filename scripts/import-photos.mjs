// Copies the company's photos into public/images/work: auto-rotates,
// strips EXIF/GPS metadata, caps size and re-encodes as JPEG.
// Usage: node scripts/import-photos.mjs <source-dir>
import sharp from "sharp";
import path from "node:path";

const src = process.argv[2];
if (!src) throw new Error("Usage: node scripts/import-photos.mjs <source-dir>");
const out = path.resolve("public/images/work");

const map = {
  "10.jpg": "truck-load-strapped",
  "14.jpg": "sofa-wrapping",
  "18.jpg": "office-boxes",
  "15.jpg": "furniture-wrapped",
  "12.jpg": "rubble-van",
  "19.jpg": "wall-unit-dismantling",
  "1.jpg": "room-cleared",
  "2.jpg": "room-dismantled",
  "3.jpg": "boxes-stacked",
  "4.jpg": "wardrobe-assembled",
  "5.jpg": "boxes-labelled",
  "6.jpg": "boxes-numbered",
  "7.jpg": "boxes-corner",
  "9.jpg": "wardrobe-suitcases",
  "11.jpg": "rubble-bags",
  "13.jpg": "furniture-storage",
  "16.jpg": "on-the-road",
  "17.jpg": "truck-loaded",
  "20.jpg": "cabinet-assembled",
};
// Remove the phone's watermark strip at the bottom of #13.
const cropBottom = { "13.jpg": 70 };

for (const [file, name] of Object.entries(map)) {
  let img = sharp(path.join(src, file)).rotate();
  const { width, height } = await img.metadata();
  if (cropBottom[file]) img = img.extract({ left: 0, top: 0, width, height: height - cropBottom[file] });
  const info = await img
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(out, `${name}.jpg`));
  console.log(`${name}.jpg ${info.width}x${info.height} ${(info.size / 1024).toFixed(0)}KB`);
}
