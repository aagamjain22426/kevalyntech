// Run after rendering art/sculpture.py
import sharp from 'sharp'
const source = process.argv[2] || '.render/knot20.png'
for (const width of [1320, 680]) {
  await sharp(source)
    .median(3)
    .resize(width)
    .webp({ quality: width === 680 ? 90 : 87, effort: 6 })
    .toFile(width === 680 ? 'public/media/loop-sm.webp' : 'public/media/loop.webp')
}
