import { allPitchClasses, formatPitchClass, type PitchClass } from '../music/notes.ts'
import type { Settings } from '../storage/types.ts'

interface NotePadProps {
  settings: Settings
  disabled?: boolean
  onPick: (pitchClass: PitchClass) => void
}

export function NotePad({ settings, disabled, onPick }: NotePadProps) {
  const notes = allPitchClasses(settings.naturalsOnly)

  return (
    <div className="notepad">
      {notes.map((pitchClass) => (
        <button
          key={pitchClass}
          type="button"
          className="note-btn"
          disabled={disabled}
          onClick={() => onPick(pitchClass)}
        >
          {formatPitchClass(pitchClass, settings.language, settings.accidentalMode)}
        </button>
      ))}
    </div>
  )
}
