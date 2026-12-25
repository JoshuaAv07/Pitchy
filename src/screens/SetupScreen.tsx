import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import type { AccidentalMode, LocaleCode } from '../music/notes.ts'
import {
  defaultTuningId,
  INSTRUMENT_STRING_COUNT,
  presetsFor,
  type InstrumentId,
} from '../music/tunings.ts'
import { useAppState } from '../state/AppState.tsx'
import type { FretCount } from '../storage/types.ts'

export function SetupScreen() {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const { settings, customTunings, updateSettings } = useAppState()
  const [draft, setDraft] = useState(settings)

  const tunings = useMemo(() => {
    return [
      ...presetsFor(draft.instrument),
      ...customTunings.filter((tuning) => tuning.instrument === draft.instrument),
    ]
  }, [customTunings, draft.instrument])

  const stringCount = INSTRUMENT_STRING_COUNT[draft.instrument]

  return (
    <section className="stack">
      <h1>{t('setup.title')}</h1>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault()
          updateSettings(draft)
          navigate('/practice')
        }}
      >
        <label>
          {t('setup.instrument')}
          <select
            value={draft.instrument}
            onChange={(event) => {
              const instrument = event.target.value as InstrumentId
              const count = INSTRUMENT_STRING_COUNT[instrument]
              setDraft((current) => ({
                ...current,
                instrument,
                tuningId: defaultTuningId(instrument),
                strings: Array.from({ length: count }, (_, index) => index),
              }))
            }}
          >
            <option value="guitar">{t('instrument.guitar')}</option>
            <option value="bass">{t('instrument.bass')}</option>
          </select>
        </label>
        <label>
          {t('setup.tuning')}
          <select
            value={draft.tuningId}
            onChange={(event) =>
              setDraft((current) => ({ ...current, tuningId: event.target.value }))
            }
          >
            {tunings.map((tuning) => (
              <option key={tuning.id} value={tuning.id}>
                {tuning.customName ?? t(tuning.nameKey ?? 'tunings.standard')}
              </option>
            ))}
          </select>
        </label>
        <label>
          {t('setup.fretCount')}
          <select
            value={draft.fretCount}
            onChange={(event) => {
              const fretCount = Number(event.target.value) as FretCount
              setDraft((current) => ({
                ...current,
                fretCount,
                fretMax: Math.min(current.fretMax, fretCount),
              }))
            }}
          >
            <option value={12}>12</option>
            <option value={15}>15</option>
            <option value={24}>24</option>
          </select>
        </label>
        <label>
          {t('setup.frets')}
          <div className="inline-fields">
            <input
              type="number"
              min={0}
              max={draft.fretCount}
              value={draft.fretMin}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  fretMin: Number(event.target.value),
                }))
              }
            />
            <input
              type="number"
              min={0}
              max={draft.fretCount}
              value={draft.fretMax}
              onChange={(event) =>
                setDraft((current) => ({
                  ...current,
                  fretMax: Number(event.target.value),
                }))
              }
            />
          </div>
        </label>
        <label>
          {t('setup.accidentals')}
          <select
            value={draft.accidentalMode}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                accidentalMode: event.target.value as AccidentalMode,
              }))
            }
          >
            <option value="both">{t('accidentals.both')}</option>
            <option value="sharps">{t('accidentals.sharps')}</option>
            <option value="flats">{t('accidentals.flats')}</option>
          </select>
        </label>
        <label>
          {t('setup.language')}
          <select
            value={draft.language}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                language: event.target.value as LocaleCode,
              }))
            }
          >
            <option value="en">{t('lang.en')}</option>
            <option value="es">{t('lang.es')}</option>
            <option value="fr">{t('lang.fr')}</option>
          </select>
        </label>
        <fieldset>
          <legend>{t('setup.strings')}</legend>
          <div className="chip-row">
            {Array.from({ length: stringCount }, (_, index) => {
              const checked = draft.strings.includes(index)
              return (
                <label key={index} className={checked ? 'chip active' : 'chip'}>
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() =>
                      setDraft((current) => ({
                        ...current,
                        strings: checked
                          ? current.strings.filter((item) => item !== index)
                          : [...current.strings, index],
                      }))
                    }
                  />
                  {t('string.n', { n: index + 1 })}
                </label>
              )
            })}
          </div>
        </fieldset>
        <label className="check">
          <input
            type="checkbox"
            checked={draft.naturalsOnly}
            onChange={(event) =>
              setDraft((current) => ({
                ...current,
                naturalsOnly: event.target.checked,
              }))
            }
          />
          {t('setup.naturals')}
        </label>
        <button className="btn" type="submit">
          {t('setup.save')}
        </button>
      </form>
    </section>
  )
}
