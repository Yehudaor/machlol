import { PEOPLE_BY_ID } from '../data/people'
import { IMAGES, portraitUrl } from '../lib/quiz'

export function Credits({ onBack }: { onBack: () => void }) {
  const rows = Object.entries(IMAGES)
    .map(([id, meta]) => ({ id, meta, person: PEOPLE_BY_ID.get(id) }))
    .filter((r) => r.person)
    .sort((a, b) => a.person!.name.localeCompare(b.person!.name, 'he'))

  return (
    <div className="credits">
      <button className="ghost-btn" onClick={onBack} style={{ marginBottom: 18 }}>
        ← חזרה
      </button>

      <h2>מקורות התמונות</h2>
      <p className="note">
        כל התמונות באפליקציה נלקחו מוויקישיתוף (Wikimedia Commons) ומוגבלות לרישיונות חופשיים
        או לנחלת הכלל בלבד. תמונות בשימוש הוגן נדחו אוטומטית ואינן מופיעות כאן.
        <br />
        <br />
        לחלק מהדמויות ההיסטוריות — רש"י, הרמב"ם, רבי יוסף קארו, הבעל שם טוב ואחרים — לא קיים
        צילום או דיוקן אותנטי. מה שמוצג הוא ציור מאוחר מדמיונו של האמן, והאפליקציה מציינת זאת
        במפורש בכל שאלה כזו.
      </p>

      <div className="credit-list">
        {rows.map(({ id, meta, person }) => (
          <div className="credit-row" key={id}>
            <img src={portraitUrl(meta.file)} alt="" loading="lazy" />
            <div>
              <div className="who">{person!.name}</div>
              <div className="lic">
                {meta.license}
                {meta.artist && meta.artist !== '—' ? ` · ${meta.artist}` : ''}
              </div>
            </div>
            <a href={meta.source} target="_blank" rel="noreferrer noopener">
              מקור ↗
            </a>
          </div>
        ))}
      </div>
    </div>
  )
}
