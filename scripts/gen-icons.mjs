// ממיר את public/icon.svg לאייקוני PNG. iOS מתעלם מ־SVG לאייקון מסך הבית.
import sharp from 'sharp'
import { readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const svg = await readFile(join(ROOT, 'public', 'icon.svg'))

for (const size of [180, 192, 512]) {
  const name = size === 180 ? 'icon-180.png' : `icon-${size}.png`
  await sharp(svg, { density: 400 })
    .resize(size, size)
    .png()
    .toFile(join(ROOT, 'public', name))
  console.log(`✓ ${name}`)
}
