import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { GameMode } from '../storage/types.ts'

const MODES: GameMode[] = ['name', 'find', 'timed', 'listen', 'hear', 'intervals', 'scales']

export function PracticeScreen() {
  const { t } = useTranslation()

  return (
    <section className="stack">
      <h1>{t('practice.title')}</h1>
      <div className="card-grid">
        {MODES.map((mode) => (
          <Link key={mode} to={`/play/${mode}`} className="card clickable">
            <h2>{t(`mode.${mode}`)}</h2>
            <p>{t(`mode.${mode}.desc`)}</p>
            <span className="card-cta">{t('practice.start')}</span>
          </Link>
        ))}
      </div>
    </section>
  )
}
