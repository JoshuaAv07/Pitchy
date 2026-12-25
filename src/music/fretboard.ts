import { isNatural, midiToPitchClass, normalizePitchClass, type PitchClass } from './notes.ts'
import type { Tuning } from './tunings.ts'

export interface Position {
  stringIndex: number
  fret: number
}

export interface FretNote {
  position: Position
  midi: number
  pitchClass: PitchClass
}

export interface PracticeFilter {
  fretMin: number
  fretMax: number
  strings: number[]
  naturalsOnly: boolean
  pitchClasses?: PitchClass[]
}

export const INTERVALS = [
  { id: 'm2', semitones: 1 },
  { id: 'M2', semitones: 2 },
  { id: 'm3', semitones: 3 },
  { id: 'M3', semitones: 4 },
  { id: 'P4', semitones: 5 },
  { id: 'TT', semitones: 6 },
  { id: 'P5', semitones: 7 },
  { id: 'm6', semitones: 8 },
  { id: 'M6', semitones: 9 },
  { id: 'm7', semitones: 10 },
  { id: 'M7', semitones: 11 },
  { id: 'P8', semitones: 12 },
] as const

export type IntervalId = (typeof INTERVALS)[number]['id']

export const SCALES = [
  { id: 'major', steps: [0, 2, 4, 5, 7, 9, 11] },
  { id: 'naturalMinor', steps: [0, 2, 3, 5, 7, 8, 10] },
  { id: 'majorPentatonic', steps: [0, 2, 4, 7, 9] },
  { id: 'minorPentatonic', steps: [0, 3, 5, 7, 10] },
] as const

export type ScaleId = (typeof SCALES)[number]['id']

export function midiAt(tuning: Tuning, stringIndex: number, fret: number): number {
  return tuning.openMidi[stringIndex] + fret
}

export function noteAt(tuning: Tuning, stringIndex: number, fret: number): FretNote {
  const midi = midiAt(tuning, stringIndex, fret)
  return {
    position: { stringIndex, fret },
    midi,
    pitchClass: midiToPitchClass(midi),
  }
}

export function positionsForPitch(
  tuning: Tuning,
  pitchClass: PitchClass,
  fretCount: number,
): Position[] {
  const positions: Position[] = []
  for (let stringIndex = 0; stringIndex < tuning.openMidi.length; stringIndex += 1) {
    for (let fret = 0; fret <= fretCount; fret += 1) {
      if (noteAt(tuning, stringIndex, fret).pitchClass === normalizePitchClass(pitchClass)) {
        positions.push({ stringIndex, fret })
      }
    }
  }
  return positions
}

export function collectPositions(
  tuning: Tuning,
  fretCount: number,
  filter: PracticeFilter,
): FretNote[] {
  const notes: FretNote[] = []
  const allowedStrings = new Set(filter.strings)
  const allowedPitchClasses = filter.pitchClasses
    ? new Set(filter.pitchClasses.map(normalizePitchClass))
    : null

  for (let stringIndex = 0; stringIndex < tuning.openMidi.length; stringIndex += 1) {
    if (!allowedStrings.has(stringIndex)) {
      continue
    }
    const maxFret = Math.min(filter.fretMax, fretCount)
    for (let fret = Math.max(0, filter.fretMin); fret <= maxFret; fret += 1) {
      const note = noteAt(tuning, stringIndex, fret)
      if (filter.naturalsOnly && !isNatural(note.pitchClass)) {
        continue
      }
      if (allowedPitchClasses && !allowedPitchClasses.has(note.pitchClass)) {
        continue
      }
      notes.push(note)
    }
  }
  return notes
}

export function intervalTarget(root: PitchClass, semitones: number): PitchClass {
  return normalizePitchClass(root + semitones)
}

export function scalePitchClasses(root: PitchClass, scaleId: ScaleId): PitchClass[] {
  const scale = SCALES.find((item) => item.id === scaleId)
  if (!scale) {
    return []
  }
  return scale.steps.map((step) => normalizePitchClass(root + step))
}

export function isPitchInScale(
  pitchClass: PitchClass,
  root: PitchClass,
  scaleId: ScaleId,
): boolean {
  return scalePitchClasses(root, scaleId).includes(normalizePitchClass(pitchClass))
}

export function samePosition(a: Position, b: Position): boolean {
  return a.stringIndex === b.stringIndex && a.fret === b.fret
}

export const INLAY_FRETS = new Set([3, 5, 7, 9, 12, 15, 17, 19, 21, 24])
export const DOUBLE_INLAY_FRETS = new Set([12, 24])
