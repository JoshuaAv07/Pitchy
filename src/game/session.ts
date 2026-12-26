import {
  collectPositions,
  INTERVALS,
  intervalTarget,
  isPitchInScale,
  SCALES,
  type FretNote,
  type IntervalId,
  type ScaleId,
} from '../music/fretboard.ts'
import { allPitchClasses, type PitchClass } from '../music/notes.ts'
import type { Tuning } from '../music/tunings.ts'
import type { GameMode, Settings } from '../storage/types.ts'

export interface Question {
  id: string
  kind: GameMode | 'timed-name' | 'timed-find'
  note: FretNote
  promptPitchClass: PitchClass
  intervalId?: IntervalId
  targetPitchClass?: PitchClass
  scaleId?: ScaleId
  scaleRoot?: PitchClass
  inScale?: boolean
}

export interface AnswerLog {
  pitchClass: PitchClass
  stringIndex: number
  missed: boolean
}

function pick<T>(items: T[]): T {
  return items[Math.floor(Math.random() * items.length)]
}

function practiceNotes(
  tuning: Tuning,
  settings: Settings,
  weakPitchClasses?: PitchClass[],
): FretNote[] {
  return collectPositions(tuning, settings.fretCount, {
    fretMin: settings.fretMin,
    fretMax: settings.fretMax,
    strings: settings.strings,
    naturalsOnly: settings.naturalsOnly,
    pitchClasses: weakPitchClasses,
  })
}

export function buildQuestion(
  mode: GameMode,
  tuning: Tuning,
  settings: Settings,
  index: number,
  weakPitchClasses?: PitchClass[],
): Question | null {
  const notes = practiceNotes(tuning, settings, weakPitchClasses)
  if (notes.length === 0) {
    return null
  }

  const note = pick(notes)
  const id = `${mode}-${index}-${note.position.stringIndex}-${note.position.fret}`

  if (mode === 'timed') {
    const timedKind = Math.random() > 0.5 ? 'timed-name' : 'timed-find'
    return {
      id,
      kind: timedKind,
      note,
      promptPitchClass: note.pitchClass,
    }
  }

  if (mode === 'intervals') {
    const interval = pick([...INTERVALS])
    return {
      id,
      kind: mode,
      note,
      promptPitchClass: note.pitchClass,
      intervalId: interval.id,
      targetPitchClass: intervalTarget(note.pitchClass, interval.semitones),
    }
  }

  if (mode === 'scales') {
    const scale = pick([...SCALES])
    const roots = allPitchClasses(settings.naturalsOnly)
    const scaleRoot = pick(roots)
    return {
      id,
      kind: mode,
      note,
      promptPitchClass: note.pitchClass,
      scaleId: scale.id,
      scaleRoot,
      inScale: isPitchInScale(note.pitchClass, scaleRoot, scale.id),
    }
  }

  return {
    id,
    kind: mode,
    note,
    promptPitchClass: note.pitchClass,
  }
}

export function isNameMode(kind: Question['kind']): boolean {
  return kind === 'name' || kind === 'listen' || kind === 'hear' || kind === 'timed-name'
}

export function playsPromptSound(kind: Question['kind'] | GameMode): boolean {
  return kind === 'listen' || kind === 'hear'
}

export function isFindMode(kind: Question['kind']): boolean {
  return kind === 'find' || kind === 'timed-find' || kind === 'intervals'
}

export function answersOnFretboard(kind: Question['kind']): boolean {
  return isFindMode(kind) || kind === 'listen'
}

export function checkPitchAnswer(question: Question, pitchClass: PitchClass): boolean {
  if (question.kind === 'intervals') {
    return pitchClass === question.targetPitchClass
  }
  return pitchClass === question.promptPitchClass
}

export function checkPositionAnswer(
  question: Question,
  pitchClass: PitchClass,
): boolean {
  if (question.kind === 'intervals') {
    return pitchClass === question.targetPitchClass
  }
  return pitchClass === question.promptPitchClass
}

export function checkScaleAnswer(question: Question, answer: boolean): boolean {
  return question.inScale === answer
}

export const SESSION_LENGTH = 10
export const TIMED_SECONDS = 60
