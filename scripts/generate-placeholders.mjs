// Generates neutral SVG placeholders in public/images/.
// Replace each file with a real photograph (JPG/WEBP) and update
// src/config/images.ts. Run: node scripts/generate-placeholders.mjs
import { writeFileSync, mkdirSync } from "node:fs";

const icons = {
  truck: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <path d="M520 420h560v300H520z"/><path d="M1080 520h150l90 110v90h-240"/><circle cx="640" cy="740" r="56"/><circle cx="1180" cy="740" r="56"/>
    <path d="M600 480h120M600 530h80"/></g>`,
  movers: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <path d="M560 420h240v220H560zM840 470h200v170H840zM620 360h160v60H620zM1080 520h160v120H1080z"/><path d="M500 640h800"/>
    <path d="M680 420v220M560 530h240M940 470v170"/></g>`,
  office: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <path d="M520 560h360v40H520zM560 600v140M840 600v140M620 440h200v120H620zM700 560v-0"/>
    <path d="M960 380h260v360H960zM960 500h260M960 620h260M1060 440h60M1060 560h60M1060 680h60"/><path d="M480 740h820"/></g>`,
  delivery: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <path d="M520 470h300v250H520zM520 560h300M670 470v90"/><path d="M880 600h380v120H880zM920 600v-80h300v80M920 720v40M1220 720v40"/><path d="M480 760h820"/></g>`,
  waste: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <path d="M520 520h560l-50 220H570z"/><path d="M600 520l60-90 70 60 80-110 90 80 70-40 60 100"/><path d="M1080 560h120l60 80v100h-180"/>
    <circle cx="640" cy="760" r="40"/><circle cx="1160" cy="760" r="40"/></g>`,
  team: `<g fill="none" stroke="#3d5a80" stroke-width="10" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="700" cy="470" r="60"/><circle cx="900" cy="450" r="66"/><circle cx="1100" cy="470" r="60"/>
    <path d="M600 720c0-90 45-150 100-150s100 60 100 150M790 720c0-100 50-165 110-165s110 65 110 165M1000 720c0-90 45-150 100-150s100 60 100 150"/></g>`,
};

const slots = [
  ["hero-van", "truck"],
  ["residential-movers", "movers"],
  ["office-relocation", "office"],
  ["furniture-delivery", "delivery"],
  ["construction-waste", "waste"],
  ["about-team", "team"],
];

mkdirSync("public/images", { recursive: true });
for (const [name, icon] of slots) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1800" height="1200" viewBox="0 0 1800 1200">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#13294b"/><stop offset="1" stop-color="#0a1a33"/></linearGradient>
    <pattern id="p" width="48" height="48" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0v48" stroke="#ffffff" stroke-opacity="0.035" stroke-width="2"/></pattern>
  </defs>
  <rect width="1800" height="1200" fill="url(#g)"/><rect width="1800" height="1200" fill="url(#p)"/>
  <g transform="translate(0 -20)">${icons[icon]}</g>
  <text x="72" y="1128" font-family="ui-monospace, Menlo, Consolas, monospace" font-size="26" letter-spacing="4" fill="#ffffff" fill-opacity="0.35">FOTO · ${name.toUpperCase()}</text>
</svg>`;
  writeFileSync(`public/images/${name}.svg`, svg);
}
console.log("Generated", slots.length, "placeholders");
