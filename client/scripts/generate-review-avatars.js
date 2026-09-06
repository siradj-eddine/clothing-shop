// scripts/generate-review-avatars.js
// Generates circular avatar images for customer reviews
const sharp = require('sharp');
const path = require('path');

const reviews = [
  { slug: 'ahmed', initial: 'A', color1: '#3b82f6', color2: '#1e40af' },
  { slug: 'karim', initial: 'K', color1: '#10b981', color2: '#047857' },
  { slug: 'said', initial: 'S', color1: '#f59e0b', color2: '#b45309' },
  { slug: 'omar', initial: 'O', color1: '#8b5cf6', color2: '#6d28d9' },
  { slug: 'yacine', initial: 'Y', color1: '#ef4444', color2: '#b91c1c' },
  { slug: 'hamza', initial: 'H', color1: '#06b6d4', color2: '#0e7490' },
];

function buildSvg({ initial, color1, color2 }) {
  return `
  <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
    </defs>
    <circle cx="100" cy="100" r="100" fill="url(#bg)"/>
    <circle cx="100" cy="100" r="100" fill="none" stroke="#ffffff" stroke-width="6" opacity="0.9"/>
    <text x="100" y="100" font-family="Arial Black, Arial, sans-serif" font-size="100" font-weight="900" fill="#ffffff" text-anchor="middle" dominant-baseline="central">${initial}</text>
  </svg>
  `;
}

async function main() {
  const outDir = path.join(__dirname, '..', 'public', 'avatars');
  require('fs').mkdirSync(outDir, { recursive: true });
  for (const r of reviews) {
    const svg = buildSvg(r);
    const outPath = path.join(outDir, `${r.slug}.jpg`);
    await sharp(Buffer.from(svg))
      .jpeg({ quality: 90, mozjpeg: true })
      .toFile(outPath);
    console.log('Generated:', outPath);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
