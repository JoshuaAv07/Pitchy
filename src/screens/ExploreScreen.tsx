import { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Fretboard } from '../components/Fretboard.tsx'
import type { Position } from '../music/fretboard.ts'
import { formatPitchClass } from '../music/notes.ts'
import { noteAt } from '../music/fretboard.ts'
import { useAppState } from '../state/AppState.tsx'

export function ExploreScreen() {
  const { t } = useTranslation()
  const { settings, tuning } = useAppState()
  const [selected, setSelected] = useState<Position | null>(null)
  const selectedNote = selected
    ? noteAt(tuning, selected.stringIndex, selected.fret)
    : null

  return (
    <section className="stack">
      <h1>{t('explore.title')}</h1>
      <p className="lede">{t('explore.hint')}</p>
      {selectedNote ? (
        <p className="prompt">
          {formatPitchClass(
            selectedNote.pitchClass,
            settings.language,
            settings.accidentalMode,
          )}
        </p>
      ) : null}
      <Fretboard
        tuning={tuning}
        settings={settings}
        highlight={selected}
        onFretClick={(position) => setSelected(position)}
      />
    </section>
  )
}
