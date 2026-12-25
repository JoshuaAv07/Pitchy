import { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import {
  formatPitchClass,
  midiToOctave,
  midiToPitchClass,
  noteNameToMidi,
} from '../music/notes.ts'
import {
  createCustomTuning,
  INSTRUMENT_STRING_COUNT,
  presetsFor,
} from '../music/tunings.ts'
import { useAppState } from '../state/AppState.tsx'

export function TuningsScreen() {
  const { t } = useTranslation()
  const { settings, customTunings, replaceCustomTunings, updateSettings } = useAppState()
  const stringCount = INSTRUMENT_STRING_COUNT[settings.instrument]
  const [name, setName] = useState('')
  const [openMidi, setOpenMidi] = useState<number[]>(() =>
    Array.from({ length: stringCount }, (_, index) =>
      settings.instrument === 'bass' ? [28, 33, 38, 43][index] : [40, 45, 50, 55, 59, 64][index],
    ),
  )

  useEffect(() => {
    setOpenMidi(
      Array.from({ length: stringCount }, (_, index) =>
        settings.instrument === 'bass'
          ? [28, 33, 38, 43][index]
          : [40, 45, 50, 55, 59, 64][index],
      ),
    )
  }, [settings.instrument, stringCount])

  const customForInstrument = useMemo(
    () => customTunings.filter((tuning) => tuning.instrument === settings.instrument),
    [customTunings, settings.instrument],
  )

  return (
    <section className="stack">
      <h1>{t('tunings.title')}</h1>
      <h2>{t('tunings.presets')}</h2>
      <div className="card-grid">
        {presetsFor(settings.instrument).map((tuning) => (
          <button
            key={tuning.id}
            type="button"
            className={settings.tuningId === tuning.id ? 'card clickable active' : 'card clickable'}
            onClick={() => updateSettings({ tuningId: tuning.id })}
          >
            <h2>{t(tuning.nameKey ?? 'tunings.standard')}</h2>
            <p>
              {tuning.openMidi
                .map((midi) =>
                  formatPitchClass(
                    midiToPitchClass(midi),
                    settings.language,
                    settings.accidentalMode,
                  ),
                )
                .join(' ')}
            </p>
          </button>
        ))}
      </div>
      <h2>{t('tunings.custom')}</h2>
      {customForInstrument.length === 0 ? <p>{t('tunings.empty')}</p> : null}
      <div className="card-grid">
        {customForInstrument.map((tuning) => (
          <article key={tuning.id} className="card">
            <h2>{tuning.customName}</h2>
            <p>
              {tuning.openMidi
                .map((midi) =>
                  formatPitchClass(
                    midiToPitchClass(midi),
                    settings.language,
                    settings.accidentalMode,
                  ),
                )
                .join(' ')}
            </p>
            <div className="actions">
              <button
                type="button"
                className="btn"
                onClick={() => updateSettings({ tuningId: tuning.id })}
              >
                {t('tunings.use')}
              </button>
              <button
                type="button"
                className="btn secondary"
                onClick={() =>
                  replaceCustomTunings(customTunings.filter((item) => item.id !== tuning.id))
                }
              >
                {t('tunings.delete')}
              </button>
            </div>
          </article>
        ))}
      </div>
      <h2>{t('tunings.create')}</h2>
      <form
        className="form-grid"
        onSubmit={(event) => {
          event.preventDefault()
          if (!name.trim()) {
            return
          }
          const tuning = createCustomTuning(settings.instrument, name, openMidi)
          replaceCustomTunings([...customTunings, tuning])
          updateSettings({ tuningId: tuning.id })
          setName('')
        }}
      >
        <label>
          {t('tunings.name')}
          <input value={name} onChange={(event) => setName(event.target.value)} />
        </label>
        {openMidi.map((midi, index) => (
          <label key={index}>
            {t('tunings.string', { n: index + 1 })}
            <div className="inline-fields">
              <select
                value={midiToPitchClass(midi)}
                onChange={(event) => {
                  const pitchClass = Number(event.target.value)
                  const octave = midiToOctave(midi)
                  setOpenMidi((current) =>
                    current.map((value, itemIndex) =>
                      itemIndex === index ? noteNameToMidi(pitchClass, octave) : value,
                    ),
                  )
                }}
              >
                {Array.from({ length: 12 }, (_, pitchClass) => (
                  <option key={pitchClass} value={pitchClass}>
                    {formatPitchClass(
                      pitchClass,
                      settings.language,
                      settings.accidentalMode,
                    )}
                  </option>
                ))}
              </select>
              <select
                value={midiToOctave(midi)}
                onChange={(event) => {
                  const octave = Number(event.target.value)
                  const pitchClass = midiToPitchClass(midi)
                  setOpenMidi((current) =>
                    current.map((value, itemIndex) =>
                      itemIndex === index ? noteNameToMidi(pitchClass, octave) : value,
                    ),
                  )
                }}
              >
                {[0, 1, 2, 3, 4, 5].map((octave) => (
                  <option key={octave} value={octave}>
                    {octave}
                  </option>
                ))}
              </select>
            </div>
          </label>
        ))}
        <button className="btn" type="submit">
          {t('tunings.save')}
        </button>
      </form>
    </section>
  )
}
