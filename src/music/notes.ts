export const PITCH_CLASS_COUNT = 12

export type PitchClass = number
export type AccidentalMode = 'sharps' | 'flats' | 'both'
export type LocaleCode = 'en' | 'es' | 'fr'

const LETTER_SHARP = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
const LETTER_FLAT = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'Gb', 'G', 'Ab', 'A', 'Bb', 'B']

const SOLFEGE_ES_SHARP = ['Do', 'Do#', 'Re', 'Re#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
const SOLFEGE_ES_FLAT = ['Do', 'Reb', 'Re', 'Mib', 'Mi', 'Fa', 'Solb', 'Sol', 'Lab', 'La', 'Sib', 'Si']

const SOLFEGE_FR_SHARP = ['Do', 'Do#', 'Ré', 'Ré#', 'Mi', 'Fa', 'Fa#', 'Sol', 'Sol#', 'La', 'La#', 'Si']
const SOLFEGE_FR_FLAT = ['Do', 'Réb', 'Ré', 'Mib', 'Mi', 'Fa', 'Solb', 'Sol', 'Lab', 'La', 'Sib', 'Si']

const NATURAL_PITCH_CLASSES = new Set([0, 2, 4, 5, 7, 9, 11])

export function normalizePitchClass(value: number): PitchClass {
  return ((value % PITCH_CLASS_COUNT) + PITCH_CLASS_COUNT) % PITCH_CLASS_COUNT
}

export function isNatural(pitchClass: PitchClass): boolean {
  return NATURAL_PITCH_CLASSES.has(normalizePitchClass(pitchClass))
}

export function midiToFrequency(midi: number): number {
  return 440 * 2 ** ((midi - 69) / 12)
}

export function midiToPitchClass(midi: number): PitchClass {
  return normalizePitchClass(midi)
}

function namesFor(locale: LocaleCode, accidentals: 'sharps' | 'flats'): string[] {
  if (locale === 'es') {
    return accidentals === 'flats' ? SOLFEGE_ES_FLAT : SOLFEGE_ES_SHARP
  }
  if (locale === 'fr') {
    return accidentals === 'flats' ? SOLFEGE_FR_FLAT : SOLFEGE_FR_SHARP
  }
  return accidentals === 'flats' ? LETTER_FLAT : LETTER_SHARP
}

export function formatPitchClass(
  pitchClass: PitchClass,
  locale: LocaleCode,
  accidentalMode: AccidentalMode,
): string {
  const pc = normalizePitchClass(pitchClass)
  if (isNatural(pc) || accidentalMode === 'sharps') {
    return namesFor(locale, 'sharps')[pc]
  }
  if (accidentalMode === 'flats') {
    return namesFor(locale, 'flats')[pc]
  }
  return `${namesFor(locale, 'sharps')[pc]} / ${namesFor(locale, 'flats')[pc]}`
}

export function pitchClassFromLabel(
  label: string,
  locale: LocaleCode,
): PitchClass | null {
  const trimmed = label.trim()
  for (let pc = 0; pc < PITCH_CLASS_COUNT; pc += 1) {
    const labels = [
      formatPitchClass(pc, locale, 'sharps'),
      formatPitchClass(pc, locale, 'flats'),
      formatPitchClass(pc, locale, 'both'),
    ]
    if (labels.includes(trimmed)) {
      return pc
    }
  }
  return null
}

export function allPitchClasses(naturalsOnly: boolean): PitchClass[] {
  const values = Array.from({ length: PITCH_CLASS_COUNT }, (_, index) => index)
  return naturalsOnly ? values.filter(isNatural) : values
}

export function noteNameToMidi(pitchClass: PitchClass, octave: number): number {
  return (octave + 1) * 12 + normalizePitchClass(pitchClass)
}

export function midiToOctave(midi: number): number {
  return Math.floor(midi / 12) - 1
}
