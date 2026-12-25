import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { formatPitchClass } from '../music/notes.ts'
import { useAppState } from '../state/AppState.tsx'

export function ResultsScreen() {
  const { t } = useTranslation()
  const { progress, settings, weakSpots } = useAppState()
  const session = progress.lastSession

  if (!session) {
    return (
      <section className="stack">
        <h1>{t('results.title')}</h1>
        <p>{t('progress.empty')}</p>
      </section>
    )
  }

  const accuracy = session.total === 0 ? 0 : session.correct / session.total

  return (
    <section className="stack">
      <h1>{t('results.title')}</h1>
      <div className="card-grid">
        <article className="card">
          <h2>{t('results.correct')}</h2>
          <p>
            {session.correct}/{session.total}
          </p>
        </article>
        <article className="card">
          <h2>{t('results.accuracy')}</h2>
          <p>{Math.round(accuracy * 100)}%</p>
        </article>
        <article className="card">
          <h2>{t('results.bestStreak')}</h2>
          <p>{session.bestStreak}</p>
        </article>
        <article className="card">
          <h2>{t('play.score')}</h2>
          <p>{session.score}</p>
        </article>
      </div>
      <h2>{t('results.misses')}</h2>
      {session.missedPitchClasses.length === 0 ? (
        <p>{t('results.none')}</p>
      ) : (
        <div className="chip-row">
          {session.missedPitchClasses.map((pitchClass, index) => (
            <span key={`${pitchClass}-${index}`} className="chip">
              {formatPitchClass(pitchClass, settings.language, settings.accidentalMode)}
            </span>
          ))}
        </div>
      )}
      <div className="actions">
        {weakSpots.length > 0 ? (
          <Link className="btn" to={`/play/name?weak=1`}>
            {t('results.replayWeak')}
          </Link>
        ) : null}
        <Link className="btn secondary" to={`/play/${session.mode}`}>
          {t('results.again')}
        </Link>
        <Link className="btn secondary" to="/">
          {t('results.home')}
        </Link>
      </div>
    </section>
  )
}
