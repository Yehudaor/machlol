import { useState } from 'react'
import { CATEGORY_LABELS, type Person, type PersonCategory } from '../data/people'
import { IMAGES, peopleWithImages, portraitUrl } from '../lib/quiz'

const ORDER: PersonCategory[] = ['sages', 'zionism', 'leaders', 'military', 'culture', 'science']

export function Gallery({ onBack }: { onBack: () => void }) {
  const [filter, setFilter] = useState<PersonCategory | 'all'>('all')
  const [open, setOpen] = useState<Person | null>(null)

  const all = peopleWithImages()
  const shown = filter === 'all' ? all : all.filter((p) => p.category === filter)
  const present = ORDER.filter((c) => all.some((p) => p.category === c))

  return (
    <div className="gallery">
      <button className="ghost-btn" onClick={onBack} style={{ marginBottom: 16 }}>
        ← חזרה
      </button>

      <h2 className="gal-title">גלריית דמויות</h2>
      <p className="gal-note">
        {all.length} דמויות עם תמונה. לחיצה פותחת פרטים.
      </p>

      <div className="chips">
        <button
          className={`chip ${filter === 'all' ? 'on' : ''}`}
          onClick={() => setFilter('all')}
        >
          הכול
        </button>
        {present.map((c) => (
          <button
            key={c}
            className={`chip ${filter === c ? 'on' : ''}`}
            onClick={() => setFilter(c)}
          >
            {CATEGORY_LABELS[c]}
          </button>
        ))}
      </div>

      <div className="gal-grid">
        {shown.map((p) => (
          <button key={p.id} className="gal-cell" onClick={() => setOpen(p)}>
            <img src={portraitUrl(IMAGES[p.id].file)} alt={p.name} loading="lazy" />
            <span className="gal-name">{p.name}</span>
            {!p.authenticPortrait && <span className="gal-flag">ציור</span>}
          </button>
        ))}
      </div>

      {open && (
        <div className="sheet-backdrop" onClick={() => setOpen(null)}>
          <div className="sheet" onClick={(e) => e.stopPropagation()}>
            <img className="sheet-img" src={portraitUrl(IMAGES[open.id].file)} alt={open.name} />
            <h3>{open.name}</h3>
            {open.aka && <div className="sheet-aka">{open.aka}</div>}
            <div className="sheet-meta">
              {open.era} · {CATEGORY_LABELS[open.category]}
            </div>
            <p className="sheet-role">{open.role}</p>
            <ul className="facts">
              {open.facts.map((f) => (
                <li key={f}>{f}</li>
              ))}
            </ul>
            {!open.authenticPortrait && (
              <p className="sheet-warn">
                דיוקן מסורתי — ציור מאוחר מדמיונו של האמן. לדמות זו לא קיים צילום או דיוקן
                אותנטי.
              </p>
            )}
            <div className="sheet-lic">
              {IMAGES[open.id].license}
              {' · '}
              <a href={IMAGES[open.id].source} target="_blank" rel="noreferrer noopener">
                מקור התמונה ↗
              </a>
            </div>
            <button className="next-btn" onClick={() => setOpen(null)}>
              סגירה
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
