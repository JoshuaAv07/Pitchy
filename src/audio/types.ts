import type { InstrumentId } from '../music/tunings.ts'

export interface PlayNoteRequest {
  midi: number
  instrument: InstrumentId
  stringIndex: number
  durationMs?: number
}

export interface SampleManifest {
  version: 1
  files: Record<string, string>
}

export interface NoteRecorder {
  stop: () => Promise<Blob>
  cancel: () => void
}
