import type { AccidentalMode, LocaleCode, PitchClass } from '../music/notes.ts'
import type { InstrumentId, Tuning } from '../music/tunings.ts'

export type ThemeMode = 'light' | 'dark'
export type FretCount = 12 | 15 | 24
export type GameMode = 'name' | 'find' | 'timed' | 'listen' | 'hear' | 'intervals' | 'scales'

export interface Settings {
  instrument: InstrumentId
  tuningId: string
  fretCount: FretCount
  fretMin: number
  fretMax: number
  accidentalMode: AccidentalMode
  language: LocaleCode
  theme: ThemeMode
  strings: number[]
  naturalsOnly: boolean
}

export interface NoteStat {
  attempts: number
  misses: number
}

export interface SessionRecord {
  id: string
  mode: GameMode
  instrument: InstrumentId
  tuningId: string
  correct: number
  total: number
  bestStreak: number
  score: number
  missedPitchClasses: PitchClass[]
  finishedAt: string
}

export interface ProgressState {
  version: 1
  settings: Settings
  customTunings: Tuning[]
  sessions: SessionRecord[]
  noteStats: Record<string, NoteStat>
  stringStats: Record<string, NoteStat>
  lastSession: SessionRecord | null
}

export function statsKey(
  instrument: InstrumentId,
  tuningId: string,
  suffix: string | number,
): string {
  return `${instrument}:${tuningId}:${suffix}`
}
