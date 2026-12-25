import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { bestStreak, overallAccuracy } from '../storage/progress.ts'
import { useAppState } from '../state/AppState.tsx'

export function HomeScreen() {
  const { t } = useTranslation()
  const { settings, tuning, progress } = useAppState()
  const tuningName = tuning.customName ?? t(tuning.nameKey ?? 'tunings.standard')

  return (
    <section className="stack">
      <h1>Pitchy</h1>
      <p className="lede">{t('app.tagline')}</p>
      <div className="card-grid">
        <article className="card">
          <h2>{t('home.instrument')}</h2>
          <p>{t(`instrument.${settings.instrument}`)}</p>
        </article>
        <article className="card">
          <h2>{t('home.tuning')}</h2>
          <p>{tuningName}</p>
        </article>
        <article className="card">
          <h2>{t('home.sessions')}</h2>
          <p>{progress.sessions.length}</p>
        </article>
        <article className="card">
          <h2>{t('home.accuracy')}</h2>
          <p>{Math.round(overallAccuracy(progress) * 100)}%</p>
        </article>
        <article className="card">
          <h2>{t('home.streak')}</h2>
          <p>{bestStreak(progress)}</p>
        </article>
      </div>
      <div className="actions">
        <Link className="btn" to="/practice">
          {t('home.continue')}
        </Link>
        <Link className="btn secondary" to="/setup">
          {t('home.setup')}
        </Link>
        <Link className="btn secondary" to="/explore">
          {t('home.explore')}
        </Link>
        <Link className="btn secondary" to="/progress">
          {t('home.progress')}
        </Link>
      </div>
    </section>
  )
}
