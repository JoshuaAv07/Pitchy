import { useTranslation } from 'react-i18next'
import { formatPitchClass } from '../music/notes.ts'
import { INSTRUMENT_STRING_COUNT } from '../music/tunings.ts'
import { accuracyFor } from '../storage/progress.ts'
import { statsKey } from '../storage/types.ts'
import { useAppState } from '../state/AppState.tsx'

export function ProgressScreen() {
  const { t } = useTranslation()
  const { progress, settings } = useAppState()

  if (progress.sessions.length === 0) {
    return (
      <section className="stack">
        <h1>{t('progress.title')}</h1>
        <p>{t('progress.empty')}</p>
      </section>
    )
  }

  return (
    <section className="stack">
      <h1>{t('progress.title')}</h1>
      <h2>{t('progress.byNote')}</h2>
      <div className="stat-list">
        {Array.from({ length: 12 }, (_, pitchClass) => {
          const stat = accuracyFor(
            progress.noteStats,
            statsKey(settings.instrument, settings.tuningId, `n${pitchClass}`),
          )
          return (
            <div key={pitchClass} className="stat-row">
              <span>
                {formatPitchClass(pitchClass, settings.language, settings.accidentalMode)}
              </span>
              <span>
                {stat.attempts === 0 ? '—' : `${Math.round(stat.accuracy * 100)}%`}
              </span>
            </div>
          )
        })}
      </div>
      <h2>{t('progress.byString')}</h2>
      <div className="stat-list">
        {Array.from(
          { length: INSTRUMENT_STRING_COUNT[settings.instrument] },
          (_, stringIndex) => {
            const stat = accuracyFor(
              progress.stringStats,
              statsKey(settings.instrument, settings.tuningId, `s${stringIndex}`),
            )
            return (
              <div key={stringIndex} className="stat-row">
                <span>{t('string.n', { n: stringIndex + 1 })}</span>
                <span>
                  {stat.attempts === 0 ? '—' : `${Math.round(stat.accuracy * 100)}%`}
                </span>
              </div>
            )
          },
        )}
      </div>
      <h2>{t('progress.sessions')}</h2>
      <div className="stat-list">
        {progress.sessions.slice(0, 8).map((session) => (
          <div key={session.id} className="stat-row">
            <span>{t(`mode.${session.mode}`)}</span>
            <span>
              {session.correct}/{session.total}
            </span>
          </div>
        ))}
      </div>
    </section>
  )
}
