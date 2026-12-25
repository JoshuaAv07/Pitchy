import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import i18n from '../i18n/index.ts'
import { defaultTuningId, findTuning, type Tuning } from '../music/tunings.ts'
import {
  getWeakSpots,
  loadProgress,
  saveCustomTunings,
  saveSession,
  saveSettings,
} from '../storage/progress.ts'
import type { PitchClass } from '../music/notes.ts'
import type { ProgressState, SessionRecord, Settings } from '../storage/types.ts'

interface AppStateValue {
  progress: ProgressState
  settings: Settings
  tuning: Tuning
  customTunings: Tuning[]
  updateSettings: (patch: Partial<Settings>) => void
  replaceCustomTunings: (tunings: Tuning[]) => void
  recordSession: (
    session: SessionRecord,
    answers: Array<{ pitchClass: PitchClass; stringIndex: number; missed: boolean }>,
  ) => void
  weakSpots: PitchClass[]
}

const AppStateContext = createContext<AppStateValue | null>(null)

export function AppStateProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<ProgressState>(() => loadProgress())

  const selectedTuning = findTuning(progress.settings.tuningId, progress.customTunings)
  const tuning =
    selectedTuning && !selectedTuning.paused
      ? selectedTuning
      : findTuning(defaultTuningId(progress.settings.instrument), [])!

  useEffect(() => {
    document.documentElement.dataset.theme = progress.settings.theme
    document.documentElement.lang = progress.settings.language
    void i18n.changeLanguage(progress.settings.language)
  }, [progress.settings.theme, progress.settings.language])

  const value = useMemo<AppStateValue>(
    () => ({
      progress,
      settings: progress.settings,
      tuning,
      customTunings: progress.customTunings,
      updateSettings: (patch) => {
        setProgress((current) => saveSettings(current, { ...current.settings, ...patch }))
      },
      replaceCustomTunings: (tunings) => {
        setProgress((current) => saveCustomTunings(current, tunings))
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
