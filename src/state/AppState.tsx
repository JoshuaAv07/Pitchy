import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import i18n from '../i18n/index.ts'
import { setPlaybackVolume } from '../audio/player.ts'
import { defaultTuningId, findTuning, type Tuning } from '../music/tunings.ts'
import {
  getWeakSpots,
  loadProgress,
  saveSession,
  saveSettings,
} from '../storage/progress.ts'
import type { PitchClass } from '../music/notes.ts'
import type { ProgressState, SessionRecord, Settings } from '../storage/types.ts'

interface AppStateValue {
  progress: ProgressState
  settings: Settings
  tuning: Tuning
  updateSettings: (patch: Partial<Settings>) => void
  recordSession: (
    session: SessionRecord,
    answers: Array<{ pitchClass: PitchClass; stringIndex: number; missed: boolean }>,
  ) => void
  weakSpots: PitchClass[]
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())

  const selectedTuning = findTuning(progress.settings.tuningId)
  const tuning =
    selectedTuning &&
    !selectedTuning.paused &&
    selectedTuning.instrument === progress.settings.instrument
      ? selectedTuning
      : findTuning(defaultTuningId(progress.settings.instrument))!

  useEffect(() => {
    document.documentElement.dataset.theme = progress.settings.theme
    document.documentElement.lang = progress.settings.language
    void i18n.changeLanguage(progress.settings.language)
  }, [progress.settings.theme, progress.settings.language])

  useEffect(() => {
    setPlaybackVolume(progress.settings.volume)
  }, [progress.settings.volume])

  const value = useMemo<AppStateValue>(
    () => ({
      progress,
      settings: progress.settings,
      tuning,
      updateSettings: (patch) => {
        setProgress((current) => saveSettings(current, { ...current.settings, ...patch }))
      },
      recordSession: (session, answers) => {
        setProgress((current) => saveSession(current, session, answers))
      },
      weakSpots: getWeakSpots(progress),
    }),
    [progress, tuning],
  )

  return <AppStateContext.Provider value={value}>{children}</AppStateContext.Provider>
}

export function useAppState(): AppStateValue {
  const value = useContext(AppStateContext)
  if (!value) {
    throw new Error('useAppState must be used within AppStateProvider')
  }
  return value
}
