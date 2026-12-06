/**
 * Generates the default social sharing image (1200×630) at public/og/quest-calm.jpg.
 * Run with: node scripts/generate-og.mjs
 */
import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';

const W = 1200;
const H = 630;

const background = Buffer.from(`
<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}">
  <defs>
    <radialGradient id="glow" cx="78%" cy="45%" r="55%">
      <stop offset="0%" stop-color="#b0704f" stop-opacity="0.55"/>
      <stop offset="100%" stop-color="#101a15" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="orb" cx="35%" cy="30%" r="75%">
      <stop offset="0%" stop-color="#f4e2d3"/>
      <stop offset="42%" stop-color="#c99b91"/>
      <stop offset="100%" stop-color="#1d1a22"/>
    </radialGradient>
  </defs>
  <rect width="100%" height="100%" fill="#101a15"/>
  <rect width="100%" height="100%" fill="url(#glow)"/>
  <circle cx="930" cy="300" r="190" fill="url(#orb)"/>
  <ellipse cx="930" cy="300" rx="260" ry="62" fill="none" stroke="#f4efe5" stroke-opacity="0.35" transform="rotate(-18 930 300)"/>
  <g font-family="Georgia, 'Times New Roman', serif" fill="#f4efe5">
    <text x="80" y="118" font-family="Segoe UI, Arial, sans-serif" font-size="20" letter-spacing="5" fill="#aab4a6">QUEST CALM THERAPY</text>
    <text x="76" y="300" font-size="92" font-weight="300" letter-spacing="-3">Find your way</text>
    <text x="76" y="400" font-size="92" font-weight="300" letter-spacing="-3">back to <tspan font-style="italic" fill="#e0a383">calm.</tspan></text>
    <text x="80" y="520" font-family="Segoe UI, Arial, sans-serif" font-size="24" fill="#aab4a6">Counselling for addiction recovery, trauma, grief &amp; emotional wellbeing</text>
  </g>
</svg>`);

await mkdir('public/og', { recursive: true });
await sharp(background).jpeg({ quality: 86, mozjpeg: true }).toFile('public/og/quest-calm.jpg');
console.log('✓ public/og/quest-calm.jpg');
