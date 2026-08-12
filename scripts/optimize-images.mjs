// דוחס את הדיוקנאות. הן מוצגות לכל היותר ב־190px (רטינה: ~380px),
// אז 640px רוחב זה בזבוז של מגה-בייטים בטעינה בנייד.
import sharp from 'sharp'
import { readdir, stat, rename, unlink, readFile, writeFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join, extname } from 'node:path'

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..')
const DIR = join(ROOT, 'public', 'portraits')
const META = join(ROOT, 'src', 'data', 'images.json')
const MAX = 420

const files = (await readdir(DIR)).filter((f) => /\.(jpe?g|png|gif)$/i.test(f))
let before = 0
let after = 0

for (const file of files) {
  const src = join(DIR, file)
  before += (await stat(src)).size

  const tmp = join(DIR, `__tmp_${file}`)
  await sharp(src)
    .resize(MAX, MAX, { fit: 'inside', withoutEnlargement: true })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(tmp)

  // כל הקבצים הופכים ל־jpg; אם המקור היה png/gif מוחקים אותו
  const target = join(DIR, file.replace(extname(file), '.jpg'))
  if (target !== src) await unlink(src)
  await rename(tmp, target)
  after += (await stat(target)).size
}

// הכול הומר ל־jpg, אז כל הפניה ל־png/gif ב־images.json נשברה. מעדכנים אותה כאן —
// אחרת שלוש דמויות היו מציגות תמונה שבורה בשקט.
const meta = JSON.parse(await readFile(META, 'utf8'))
let fixed = 0
for (const id of Object.keys(meta)) {
  const next = meta[id].file.replace(/\.(png|gif|jpeg)$/i, '.jpg')
  if (next !== meta[id].file) {
    meta[id].file = next
    fixed++
  }
}
if (fixed) await writeFile(META, JSON.stringify(meta, null, 2) + '\n', 'utf8')

const mb = (n) => (n / 1024 / 1024).toFixed(1)
console.log(`${files.length} תמונות: ${mb(before)}MB → ${mb(after)}MB`)
if (fixed) console.log(`עודכנו ${fixed} הפניות ב־images.json`)
