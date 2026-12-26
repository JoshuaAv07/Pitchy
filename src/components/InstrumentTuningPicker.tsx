import { useTranslation } from 'react-i18next'
import { presetsFor, type InstrumentId } from '../music/tunings.ts'
import { useAppState } from '../state/AppState.tsx'
import { withInstrument, withTuning } from '../storage/progress.ts'

const INSTRUMENTS: InstrumentId[] = ['guitar', 'bass']

export function InstrumentTuningPicker({
  compact = false,
}: {
  compact?: boolean
}) {
  const { t } = useTranslation()
  const { settings, updateSettings } = useAppState()
  const tunings = presetsFor(settings.instrument)

  function chooseInstrument(instrument: InstrumentId) {
    updateSettings(withInstrument(settings, instrument))
  }

  function chooseTuning(tuningId: string) {
    updateSettings(withTuning(settings, tuningId))
  }

  if (compact) {
    return (
      <div className="instrument-switch">
        <div className="segmented" role="group" aria-label={t('setup.instrument')}>
          {INSTRUMENTS.map((instrument) => (
            <button
              key={instrument}
              type="button"
              className={settings.instrument === instrument ? 'active' : undefined}
              aria-pressed={settings.instrument === instrument}
              onClick={() => chooseInstrument(instrument)}
            >
              {t(`instrument.${instrument}`)}
            </button>
          ))}
        </div>
        <label className="sr-only" htmlFor="header-tuning">
          {t('setup.tuning')}
        </label>
        <select
          id="header-tuning"
          value={settings.tuningId}
          onChange={(event) => chooseTuning(event.target.value)}
        >
          {tunings.map((tuning) => (
            <option key={tuning.id} value={tuning.id}>
              {t(tuning.nameKey ?? 'tunings.standard')}
            </option>
          ))}
        </select>
      </div>
    )
  }

  return (
    <div className="picker-stack">
      <div className="picker-step">
        <p className="picker-label">{t('setup.instrument')}</p>
        <div className="chip-row" role="group" aria-label={t('setup.instrument')}>
          {INSTRUMENTS.map((instrument) => (
            <button
              key={instrument}
              type="button"
              className={settings.instrument === instrument ? 'chip active' : 'chip'}
              aria-pressed={settings.instrument === instrument}
              onClick={() => chooseInstrument(instrument)}
            >
              {t(`instrument.${instrument}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="picker-step">
        <p className="picker-label">{t('setup.tuning')}</p>
        <div className="chip-row" role="group" aria-label={t('setup.tuning')}>
          {tunings.map((tuning) => (
            <button
              key={tuning.id}
              type="button"
              className={settings.tuningId === tuning.id ? 'chip active' : 'chip'}
              aria-pressed={settings.tuningId === tuning.id}
              onClick={() => chooseTuning(tuning.id)}
            >
              {t(tuning.nameKey ?? 'tunings.standard')}
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}
