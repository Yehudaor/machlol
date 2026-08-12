// מוריד דיוקנאות לדמויות שב־src/data/people.ts.
//
// למה דרך ויקיפדיה ולא חיפוש בוויקישיתוף: חיפוש חופשי על "בן-גוריון" מחזיר את
// נמל התעופה. תמונת הערך הראשית ("pageimage") נבחרת בידי עורכי הערך, ולכן היא
// כמעט תמיד האדם הנכון.
//
// מדיניות רישוי: מורידים אך ורק קבצים שיושבים ב־/wikipedia/commons/. קובץ שהועלה
// מקומית לוויקיפדיה (/wikipedia/he/, /wikipedia/en/) הוא כמעט תמיד "שימוש הוגן"
// ולא רישיון חופשי — נדחה. בנוסף נבדק שם הרישיון עצמו מול רשימת היתר.

import { writeFile, readFile, mkdir } from 'node:fs/promises'
import { createWriteStream } from 'node:fs'
import { pipeline } from 'node:stream/promises'
import { Readable } from 'node:stream'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const __dirname = dirname(fileURLToPath(import.meta.url))
const ROOT = join(__dirname, '..')
const OUT_DIR = join(ROOT, 'public', 'portraits')
const META_PATH = join(ROOT, 'src', 'data', 'images.json')

const UA = 'MachlolQuizApp/0.1 (educational Hebrew quiz; contact via github.com/Yehudaor)'

// רישיונות שמותר להשתמש בהם. הכול חופשי או נחלת הכלל.
const ALLOWED = [
  /^public domain/i,
  /^pd/i,
  /^cc0/i,
  /^cc[ -]by/i,
  /^gfdl/i,
  /^gpl/i,
  /^attribution/i,
  /^free art/i,
]

const isAllowedLicense = (name) => !!name && ALLOWED.some((re) => re.test(name.trim()))

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * fetch עם נסיגה מעריכית. ויקיפדיה מחזירה 429 כשמפציצים אותה, ואז צריך
 * פשוט להמתין — הבקשה עצמה תקינה. מכבד את כותרת Retry-After כשהיא קיימת.
 */
async function politeFetch(url, tries = 6) {
  let wait = 2000
  for (let attempt = 1; attempt <= tries; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': UA } })
    if (res.ok) return res
    if (res.status === 429 || res.status >= 500) {
      const retryAfter = Number(res.headers.get('retry-after'))
      const delay = Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : wait
      if (attempt === tries) throw new Error(`${res.status} אחרי ${tries} ניסיונות`)
      process.stdout.write(` [${res.status}, ממתין ${Math.round(delay / 1000)}ש׳]`)
      await sleep(delay)
      wait = Math.min(wait * 2, 60000)
      continue
    }
    throw new Error(String(res.status))
  }
  throw new Error('unreachable')
}

async function api(host, params) {
  const url = `https://${host}/w/api.php?${new URLSearchParams({ format: 'json', ...params })}`
  const res = await politeFetch(url)
  return res.json()
}

/** תמונת הערך הראשית. מחזיר את כתובת הקובץ המקורי, או null. */
async function leadImage(host, title) {
  const data = await api(host, {
    action: 'query',
    titles: title,
    prop: 'pageimages',
    piprop: 'original|name',
    redirects: '1',
  })
  const pages = data?.query?.pages ?? {}
  for (const key of Object.keys(pages)) {
    const page = pages[key]
    if (key === '-1' || page.missing !== undefined) continue
    if (page.original?.source) {
      return { source: page.original.source, file: page.pageimage }
    }
  }
  return null
}

/** רישיון + ייחוס + כתובת תמונה ממוזערת, מוויקישיתוף. */
async function commonsMeta(fileName, width = 640) {
  const data = await api('commons.wikimedia.org', {
    action: 'query',
    titles: `File:${fileName}`,
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: String(width),
  })
  const pages = data?.query?.pages ?? {}
  for (const key of Object.keys(pages)) {
    if (key === '-1') continue
    const info = pages[key]?.imageinfo?.[0]
    if (!info) continue
    const meta = info.extmetadata ?? {}
    const strip = (html) =>
      html ? String(html).replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim() : ''
    return {
      license: strip(meta.LicenseShortName?.value) || 'unknown',
      artist: strip(meta.Artist?.value),
      credit: strip(meta.Credit?.value),
      descriptionUrl: info.descriptionurl,
      thumb: (info.thumburl || info.url || '').split('?')[0],
    }
  }
  return null
}

async function download(url, dest) {
  const res = await politeFetch(url)
  await pipeline(Readable.fromWeb(res.body), createWriteStream(dest))
}

async function main() {
  // קוראים את רשימת הדמויות מקובץ ה־TS בלי להריץ TypeScript: מחלצים את
  // השדות שאנחנו צריכים בעזרת regex על המקור.
  // התבנית מטפלת בגרש מוברח (ז\'בוטינסקי, מלובביץ\') — regex נאיבי חותך שם באמצע.
  const field = (block, key) => {
    const m = block.match(new RegExp(`${key}: '((?:[^'\\\\]|\\\\.)*)'`))
    return m ? m[1].replace(/\\(.)/g, '$1') : undefined
  }

  const src = await readFile(join(ROOT, 'src', 'data', 'people.ts'), 'utf8')
  const people = []
  for (const block of src.split(/\n  \{\n/).slice(1)) {
    const id = field(block, 'id')
    const wiki = field(block, 'wiki')
    const name = field(block, 'name')
    if (id && wiki) people.push({ id, wiki, name })
  }

  console.log(`נמצאו ${people.length} דמויות\n`)
  await mkdir(OUT_DIR, { recursive: true })

  // המשכיות: ריצה חוזרת לא מורידה שוב מה שכבר יש, כדי לא להיחסם שוב
  let images = {}
  try {
    images = JSON.parse(await readFile(META_PATH, 'utf8'))
    const have = Object.keys(images).length
    if (have) console.log(`ממשיך מריצה קודמת — ${have} כבר קיימות\n`)
  } catch {
    /* ריצה ראשונה */
  }

  const failures = []

  for (const [i, person] of people.entries()) {
    const tag = `[${String(i + 1).padStart(2, '0')}/${people.length}] ${person.name}`
    if (images[person.id]) {
      console.log(`${tag} — ✓ כבר קיימת`)
      continue
    }
    try {
      // עברית קודם, אנגלית כגיבוי (לפעמים לערך העברי אין תמונה חופשית)
      let hit = await leadImage('he.wikipedia.org', person.wiki)
      let via = 'he'
      if (!hit || !hit.source.includes('/wikipedia/commons/')) {
        await sleep(400)
        const en = await leadImage('en.wikipedia.org', person.wiki)
        if (en && en.source.includes('/wikipedia/commons/')) {
          hit = en
          via = 'en'
        }
      }

      if (!hit) {
        failures.push({ ...person, why: 'אין תמונה בערך' })
        console.log(`${tag} — ✗ אין תמונה`)
        continue
      }
      if (!hit.source.includes('/wikipedia/commons/')) {
        failures.push({ ...person, why: 'התמונה אינה בוויקישיתוף (כנראה שימוש הוגן)' })
        console.log(`${tag} — ✗ לא חופשי (מקומי)`)
        continue
      }

      await sleep(400)
      const meta = await commonsMeta(hit.file)
      if (!meta) {
        failures.push({ ...person, why: 'אין מטא-דאטה בוויקישיתוף' })
        console.log(`${tag} — ✗ אין מטא-דאטה`)
        continue
      }
      if (!isAllowedLicense(meta.license)) {
        failures.push({ ...person, why: `רישיון לא מאושר: ${meta.license}` })
        console.log(`${tag} — ✗ רישיון ${meta.license}`)
        continue
      }

      const ext = (meta.thumb.match(/\.(jpe?g|png|gif)$/i)?.[1] ?? 'jpg').toLowerCase()
      const fileName = `${person.id}.${ext === 'jpeg' ? 'jpg' : ext}`
      await download(meta.thumb, join(OUT_DIR, fileName))

      images[person.id] = {
        file: fileName,
        license: meta.license,
        artist: meta.artist || '—',
        credit: meta.credit || '—',
        source: meta.descriptionUrl,
        via,
      }
      // שומרים אחרי כל הצלחה, כדי שנפילה באמצע לא תאבד את מה שכבר ירד
      await writeFile(META_PATH, JSON.stringify(images, null, 2) + '\n', 'utf8')
      console.log(`${tag} — ✓ ${meta.license}${via === 'en' ? ' (מוויקי אנגלית)' : ''}`)
    } catch (err) {
      failures.push({ ...person, why: String(err.message ?? err) })
      console.log(`${tag} — ✗ שגיאה: ${err.message ?? err}`)
    }
    await sleep(900)
  }

  await writeFile(META_PATH, JSON.stringify(images, null, 2) + '\n', 'utf8')

  console.log(`\n${'─'.repeat(50)}`)
  console.log(`✓ הורדו ${Object.keys(images).length} תמונות`)
  if (failures.length) {
    console.log(`✗ ללא תמונה (${failures.length}):`)
    for (const f of failures) console.log(`   ${f.name} — ${f.why}`)
  }
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
