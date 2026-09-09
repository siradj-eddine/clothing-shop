// scripts/generate-category-images.js
// Generates category cover images and customer review avatars for Brothers Shop
const sharp = require('sharp');
const path = require('path');

const W = 800;
const H = 600;

const categories = [
  {
    slug: 't-shirts',
    title: 'T-Shirts',
    subtitle: 'Premium Cotton',
    color1: '#0f172a',
    color2: '#1e40af',
    accent: '#3b82f6',
    icon: '👕',
  },
  {
    slug: 'jeans',
    title: 'Jeans',
    subtitle: 'Slim and Classic Fit',
    color1: '#1e293b',
    color2: '#0369a1',
    accent: '#0ea5e9',
    icon: '👖',
  },
  {
    slug: 'jackets',
    title: 'Jackets',
    subtitle: 'Leather and Bomber',
    color1: '#292524',
    color2: '#7c2d12',
    accent: '#f97316',
    icon: '🧥',
  },
  {
    slug: 'hoodies',
    title: 'Hoodies',
    subtitle: 'Cozy and Stylish',
    color1: '#18181b',
    color2: '#5b21b6',
    accent: '#a855f7',
    icon: '🧶',
  },
  {
    slug: 'shoes',
    title: 'Shoes',
    subtitle: 'Sneakers and Boots',
    color1: '#0c0a09',
    color2: '#15803d',
    accent: '#22c55e',
    icon: '👟',
  },
  {
    slug: 'accessories',
    title: 'Accessories',
    subtitle: 'Watches, Belts and More',
    color1: '#1c1917',
    color2: '#a16207',
    accent: '#eab308',
    icon: '⌚',
  },
];

function buildSvg({ title, subtitle, color1, color2, accent, icon }) {
  return `
  <svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
    <defs>
      <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stop-color="${color1}"/>
        <stop offset="100%" stop-color="${color2}"/>
      </linearGradient>
      <radialGradient id="blob" cx="50%" cy="50%" r="60%">
        <stop offset="0%" stop-color="${accent}" stop-opacity="0.4"/>
        <stop offset="100%" stop-color="${accent}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${W}" height="${H}" fill="url(#bg)"/>
    <rect width="${W}" height="${H}" fill="url(#blob)"/>

    <!-- Diagonal stripe -->
    <rect x="-100" y="450" width="1100" height="4" fill="${accent}" opacity="0.6"/>
    <rect x="-100" y="470" width="800" height="2" fill="${accent}" opacity="0.3"/>

    <!-- Center icon -->
    <text x="${W / 2}" y="280" font-size="180" text-anchor="middle" dominant-baseline="middle">${icon}</text>

    <!-- Bottom title block -->
    <rect x="60" y="380" width="${W - 120}" height="160" rx="20" fill="#000000" fill-opacity="0.3"/>
    <text x="80" y="440" font-family="Arial Black, Arial, sans-serif" font-size="56" font-weight="900" fill="#ffffff">${title}</text>
    <text x="80" y="490" font-family="Arial, sans-serif" font-size="26" font-weight="500" fill="#e2e8f0">${subtitle}</text>
    <text x="80" y="520" font-family="Arial, sans-serif" font-size="18" font-weight="600" fill="${accent}">BROTHERS SHOP ALGERIA</text>
  </svg>
  `;
}

async function main() {
  const outDir = path.join(__dirname, '..', 'public', 'categories');
  require('fs').mkdirSync(outDir, { recursive: true });
  for (const cat of categories) {
    const svg = buildSvg(cat);
    const outPath = path.join(outDir, `${cat.slug}.jpg`);
    await sharp(Buffer.from(svg)).jpeg({ quality: 88, mozjpeg: true }).toFile(outPath);
    console.log('Generated:', outPath);
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
