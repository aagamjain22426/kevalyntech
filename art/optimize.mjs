// Render the monogram with art/monogram.py first.
import sharp from 'sharp'
const source = process.argv[2] || '.render/monogram.png'
for (const width of [1200, 600]) {
  await sharp(source)
    .resize(width)
    .webp({ quality: 90, effort: 6 })
    .toFile('public/media/kevalyn-mark' + (width === 600 ? '-sm' : '') + '.webp')
}
