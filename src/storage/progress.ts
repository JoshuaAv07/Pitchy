import { detectLocale } from '../i18n/index.ts'
import type { PitchClass } from '../music/notes.ts'
import {
  defaultTuningId,
  findTuning,
  INSTRUMENT_STRING_COUNT,
  type InstrumentId,
} from '../music/tunings.ts'
import {
  statsKey,
  type GameMode,
  type NoteStat,
  type ProgressState,
  type SessionRecord,
  type Settings,
} from './types.ts'

const STORAGE_KEY = 'pitchy.progress.v1'

export function defaultSettings(): Settings {
  return {
    instrument: 'guitar',
    tuningId: defaultTuningId('guitar'),
    fretCount: 12,
    fretMin: 0,
    fretMax: 12,
    accidentalMode: 'both',
    language: typeof navigator === 'undefined' ? 'en' : detectLocale(),
    theme: 'light',
    strings: [0, 1, 2, 3, 4, 5],
    naturalsOnly: false,
    volume: 1,
  }
}

export function emptyProgress(): ProgressState {
  return {
    version: 1,
    settings: defaultSettings(),
    sessions: [],
    noteStats: {},
    stringStats: {},
    lastSession: null,
  }
}

export function loadProgress(): ProgressState {
  if (typeof localStorage === 'undefined') {
    return emptyProgress()
  }
  const raw = localStorage.getItem(STORAGE_KEY)
  if (!raw) {
    return emptyProgress()
  }
  try {
    const parsed = JSON.parse(raw) as ProgressState & { customTunings?: unknown }
    if (parsed.version !== 1) {
      return emptyProgress()
    }
    const settings = { ...defaultSettings(), ...parsed.settings }
    const selected = findTuning(settings.tuningId)
    if (!selected || selected.paused || selected.instrument !== settings.instrument) {
      settings.tuningId = defaultTuningId(settings.instrument)
    }
    return {
      ...emptyProgress(),
      sessions: parsed.sessions ?? [],
      noteStats: parsed.noteStats ?? {},
      stringStats: parsed.stringStats ?? {},
      lastSession: parsed.lastSession ?? null,
      settings,
    }
  } catch {
    return emptyProgress()
  }
}

export function saveProgress(progress: ProgressState): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(progress))
}

function bumpStat(
  stats: Record<string, NoteStat>,
  key: string,
  missed: boolean,
): Record<string, NoteStat> {
  const current = stats[key] ?? { attempts: 0, misses: 0 }
  return {
    ...stats,
    [key]: {
      attempts: current.attempts + 1,
      misses: current.misses + (missed ? 1 : 0),
    },
  }
}

export function saveSession(
  progress: ProgressState,
  session: SessionRecord,
  answers: Array<{ pitchClass: PitchClass; stringIndex: number; missed: boolean }>,
): ProgressState {
  let noteStats = progress.noteStats
  let stringStats = progress.stringStats
  for (const answer of answers) {
    noteStats = bumpStat(
      noteStats,
      statsKey(session.instrument, session.tuningId, `n${answer.pitchClass}`),
      answer.missed,
    )
    stringStats = bumpStat(
      stringStats,
      statsKey(session.instrument, session.tuningId, `s${answer.stringIndex}`),
      answer.missed,
    )
  }

  const next: ProgressState = {
    ...progress,
    sessions: [session, ...progress.sessions].slice(0, 40),
    noteStats,
    stringStats,
    lastSession: session,
  }
  saveProgress(next)
  return next
}

export function saveSettings(progress: ProgressState, settings: Settings): ProgressState {
  const stringCount = INSTRUMENT_STRING_COUNT[settings.instrument]
  const strings = settings.strings.filter((index) => index >= 0 && index < stringCount)
  const next: ProgressState = {
    ...progress,
    settings: {
      ...settings,
      strings: strings.length > 0 ? strings : Array.from({ length: stringCount }, (_, i) => i),
      fretMax: Math.min(settings.fretMax, settings.fretCount),
      volume: Math.min(1, Math.max(0, settings.volume)),
    },
  }
  saveProgress(next)
  return next
}

export function withInstrument(settings: Settings, instrument: InstrumentId): Settings {
  if (settings.instrument === instrument) {
    return settings
  }
  const stringCount = INSTRUMENT_STRING_COUNT[instrument]
  return {
    ...settings,
    instrument,
    tuningId: defaultTuningId(instrument),
    strings: Array.from({ length: stringCount }, (_, index) => index),
  }
}

export function withTuning(settings: Settings, tuningId: string): Settings {
  const tuning = findTuning(tuningId)
  if (!tuning || tuning.paused || tuning.instrument !== settings.instrument) {
    return settings
  }
  return { ...settings, tuningId }
}

export function getWeakSpots(progress: ProgressState): PitchClass[] {
  const { instrument, tuningId } = progress.settings
  return Array.from({ length: 12 }, (_, pitchClass) => pitchClass)
    .map((pitchClass) => {
      const stat = progress.noteStats[statsKey(instrument, tuningId, `n${pitchClass}`)]
      const attempts = stat?.attempts ?? 0
      const misses = stat?.misses ?? 0
      return { pitchClass, attempts, missRate: attempts === 0 ? 0 : misses / attempts }
    })
    .filter((item) => item.attempts > 0 && item.missRate > 0)
    .sort((a, b) => b.missRate - a.missRate)
    .slice(0, 4)
    .map((item) => item.pitchClass)
}

export function accuracyFor(
  stats: Record<string, NoteStat>,
  key: string,
): { attempts: number; accuracy: number } {
  const stat = stats[key]
  if (!stat || stat.attempts === 0) {
    return { attempts: 0, accuracy: 0 }
  }
  return {
    attempts: stat.attempts,
    accuracy: (stat.attempts - stat.misses) / stat.attempts,
  }
}

export function overallAccuracy(progress: ProgressState): number {
  const sessions = progress.sessions
  const total = sessions.reduce((sum, session) => sum + session.total, 0)
  if (total === 0) {
    return 0
  }
  const correct = sessions.reduce((sum, session) => sum + session.correct, 0)
  return correct / total
}

export function bestStreak(progress: ProgressState): number {
  return progress.sessions.reduce((best, session) => Math.max(best, session.bestStreak), 0)
}

export type { GameMode }
