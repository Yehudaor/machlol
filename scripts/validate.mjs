// בדיקת שפיות למאגר: מזהים כפולים, מספר מסיחים, מסיחים כפולים, שדות ריקים.
import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const DATA = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data')
const files = (await readdir(DATA)).filter((f) => f.startsWith('questions') && f.endsWith('.ts'))

// מחרוזת בגרשיים יחידים, כולל גרש מוברח (ג\'ודו)
const STR = /'((?:[^'\\]|\\.)*)'/g

const ids = new Map()
const problems = []
let total = 0
const byTopic = {}

for (const file of files) {
  const src = await readFile(join(DATA, file), 'utf8')
  const blocks = src.split(/\n  \{\n/).slice(1)
  for (const b of blocks) {
    const id = b.match(/id: '([^']+)'/)?.[1]
    const topic = b.match(/topic: '([^']+)'/)?.[1]
    if (!id || !topic) continue
    total++
    byTopic[topic] = (byTopic[topic] ?? 0) + 1

    if (ids.has(id)) problems.push(`מזהה כפול: ${id} (${file} וגם ${ids.get(id)})`)
    else ids.set(id, file)

    const optBlock = b.match(/options: \[([\s\S]*?)\],\n/)?.[1]
    if (!optBlock) {
      problems.push(`${id}: לא נמצאו אפשרויות`)
      continue
    }
    const opts = [...optBlock.matchAll(STR)].map((m) => m[1])
    if (opts.length !== 4) problems.push(`${id}: ${opts.length} אפשרויות במקום 4`)
    if (new Set(opts).size !== opts.length) problems.push(`${id}: אפשרות כפולה`)
    if (opts.some((o) => !o.trim())) problems.push(`${id}: אפשרות ריקה`)
  }
}

console.log(`סה"כ שאלות טקסט: ${total}`)
console.log(
  'פילוח:',
  Object.entries(byTopic)
    .map(([k, v]) => `${k}=${v}`)
    .join('  '),
)
if (problems.length) {
  console.log(`\n✗ ${problems.length} בעיות:`)
  problems.forEach((p) => console.log('  ' + p))
  process.exit(1)
}
console.log('\n✓ אין כפילויות, כל שאלה עם 4 מסיחים תקינים')
