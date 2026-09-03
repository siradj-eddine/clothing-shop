// scripts/generate-og-image.js
// Generates a 1200x630 Open Graph image for Brothers Shop
const sharp = require('sharp');
const path = require('path');

const W = 1200;
const H = 630;

const svg = `
<svg width="${W}" height="${H}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="bg" x1="0%" y1="0%" x2="100%" y2="100%">
      <stop offset="0%" stop-color="#0f172a"/>
      <stop offset="50%" stop-color="#1e3a8a"/>
      <stop offset="100%" stop-color="#312e81"/>
    </linearGradient>
    <radialGradient id="blob1" cx="80%" cy="20%" r="40%">
      <stop offset="0%" stop-color="#3b82f6" stop-opacity="0.6"/>
      <stop offset="100%" stop-color="#3b82f6" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="blob2" cx="20%" cy="80%" r="40%">
      <stop offset="0%" stop-color="#6366f1" stop-opacity="0.5"/>
      <stop offset="100%" stop-color="#6366f1" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <rect width="${W}" height="${H}" fill="url(#bg)"/>
  <rect width="${W}" height="${H}" fill="url(#blob1)"/>
  <rect width="${W}" height="${H}" fill="url(#blob2)"/>

  <!-- Top accent bar -->
  <rect x="0" y="0" width="${W}" height="8" fill="#3b82f6"/>

  <!-- Tag pill -->
  <rect x="80" y="100" width="380" height="50" rx="25" fill="#ffffff" fill-opacity="0.15" stroke="#ffffff" stroke-opacity="0.3" stroke-width="1"/>
  <circle cx="110" cy="125" r="6" fill="#10b981"/>
  <text x="130" y="135" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#ffffff">NEW COLLECTION 2026</text>

  <!-- Main heading -->
  <text x="80" y="260" font-family="Arial Black, Arial, sans-serif" font-size="84" font-weight="900" fill="#ffffff">Brothers Shop</text>
  <text x="80" y="340" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#dbeafe">Premium Men's Clothing</text>
  <text x="80" y="395" font-family="Arial, sans-serif" font-size="46" font-weight="700" fill="#dbeafe">in Algeria</text>

  <!-- Description -->
  <text x="80" y="460" font-family="Arial, sans-serif" font-size="24" fill="#bfdbfe">T-Shirts · Jeans · Jackets · Hoodies</text>

  <!-- Bottom bar -->
  <rect x="80" y="540" width="1040" height="50" rx="25" fill="#ffffff" fill-opacity="0.1" stroke="#ffffff" stroke-opacity="0.2" stroke-width="1"/>
  <text x="110" y="572" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#ffffff">✓ Free shipping on orders over 10,000 DZD</text>
  <text x="850" y="572" font-family="Arial, sans-serif" font-size="22" font-weight="600" fill="#ffffff">✓ All 58 Wilayas</text>
</svg>
`;

async function main() {
  const outPath = path.join(__dirname, '..', 'public', 'og-image.jpg');
  await sharp(Buffer.from(svg))
    .jpeg({ quality: 90, mozjpeg: true })
    .toFile(outPath);
  console.log('Generated:', outPath);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
