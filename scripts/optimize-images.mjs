import fs from 'fs';
import path from 'path';
import sharp from 'sharp';

const imagesDir = path.resolve('public/images');
const questionsPath = path.resolve('src/data/questions.json');

async function main() {
  const files = fs.readdirSync(imagesDir).filter(f => f.toLowerCase().endsWith('.png'));
  let totalBefore = 0;
  let totalAfter = 0;

  for (const file of files) {
    const srcPath = path.join(imagesDir, file);
    const webpName = file.replace(/\.png$/i, '.webp');
    const destPath = path.join(imagesDir, webpName);

    const beforeSize = fs.statSync(srcPath).size;
    totalBefore += beforeSize;

    const img = sharp(srcPath);
    const meta = await img.metadata();
    // Resize only if wider than 1000px, otherwise keep original dimensions for sharp signs/diagrams
    const pipeline = meta.width && meta.width > 1000 ? img.resize({ width: 1000 }) : img;
    await pipeline.webp({ quality: 82, effort: 5 }).toFile(destPath);

    const afterSize = fs.statSync(destPath).size;
    totalAfter += afterSize;

    fs.unlinkSync(srcPath);
  }

  // Update questions.json image paths .png -> .webp
  const questions = JSON.parse(fs.readFileSync(questionsPath, 'utf8'));
  let updatedCount = 0;
  for (const q of questions) {
    if (q.image && q.image.endsWith('.png')) {
      q.image = q.image.replace(/\.png$/, '.webp');
      updatedCount++;
    }
  }
  fs.writeFileSync(questionsPath, JSON.stringify(questions, null, 2), 'utf8');

  // Generate PWA icons from SVG
  const iconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
    <rect width="512" height="512" rx="112" fill="#2563eb"/>
    <circle cx="256" cy="256" r="168" fill="none" stroke="#ffffff" stroke-width="28"/>
    <circle cx="256" cy="256" r="36" fill="#ffffff"/>
    <path d="M96 256h124M292 256h124M256 292v124" stroke="#ffffff" stroke-width="28" stroke-linecap="round"/>
    <rect x="200" y="92" width="112" height="44" rx="22" fill="#facc15"/>
    <text x="256" y="123" font-family="Arial, sans-serif" font-weight="bold" font-size="30" fill="#1e293b" text-anchor="middle">B</text>
  </svg>`;

  await sharp(Buffer.from(iconSvg)).resize(192, 192).png().toFile(path.resolve('public/pwa-192x192.png'));
  await sharp(Buffer.from(iconSvg)).resize(512, 512).png().toFile(path.resolve('public/pwa-512x512.png'));

  const mb = (b) => (b / (1024 * 1024)).toFixed(2) + ' MB';
  const pct = totalBefore > 0 ? (((totalBefore - totalAfter) / totalBefore) * 100).toFixed(1) : '0';
  console.log(`Converted ${files.length} PNG -> WebP (updated ${updatedCount} questions)`);
  console.log(`Total size: ${mb(totalBefore)} -> ${mb(totalAfter)} (saved ${pct}%)`);
  console.log('Generated public/pwa-192x192.png and public/pwa-512x512.png');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
