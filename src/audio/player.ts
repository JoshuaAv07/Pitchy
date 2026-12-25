import { midiToFrequency } from '../music/notes.ts'
import { getStoredSample } from './sampleStore.ts'
import {
  cachedSampleBuffer,
  loadBundledSample,
  rememberSampleBuffer,
  sampleKey,
} from './samples.ts'
import type { PlayNoteRequest } from './types.ts'

let audioContext: AudioContext | null = null

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

async function resumeContext(context: AudioContext): Promise<void> {
  if (context.state === 'suspended') {
    await context.resume()
  }
}

function playSynth(context: AudioContext, midi: number, durationMs: number): void {
  const oscillator = context.createOscillator()
  const gain = context.createGain()
  oscillator.type = 'triangle'
  oscillator.frequency.value = midiToFrequency(midi)
  gain.gain.setValueAtTime(0.0001, context.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.18, context.currentTime + 0.02)
  gain.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + durationMs / 1000)
  oscillator.connect(gain)
  gain.connect(context.destination)
  oscillator.start()
  oscillator.stop(context.currentTime + durationMs / 1000 + 0.02)
}

function playBuffer(context: AudioContext, buffer: AudioBuffer): void {
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  gain.gain.value = 0.9
  source.connect(gain)
  gain.connect(context.destination)
  source.start()
}

async function loadRecordedSample(
  context: AudioContext,
  request: PlayNoteRequest,
): Promise<AudioBuffer | null> {
  const key = sampleKey(request.instrument, request.stringIndex, request.midi)
  const cached = cachedSampleBuffer(`local:${key}`)
  if (cached) {
    return cached
  }
  try {
    const stored = await getStoredSample(request)
    if (!stored) {
      return null
    }
    const buffer = await context.decodeAudioData(await stored.blob.arrayBuffer())
    rememberSampleBuffer(`local:${key}`, buffer)
    return buffer
  } catch {
    return null
  }
}

export async function playNote(request: PlayNoteRequest): Promise<void> {
  const context = getContext()
  await resumeContext(context)

  const recorded = await loadRecordedSample(context, request)
  if (recorded) {
    playBuffer(context, recorded)
    return
  }

  const bundled = await loadBundledSample(context, request)
  if (bundled) {
    playBuffer(context, bundled)
    return
  }

  playSynth(context, request.midi, request.durationMs ?? 700)
}

export async function playMidi(midi: number, durationMs = 700): Promise<void> {
  const context = getContext()
  await resumeContext(context)
  playSynth(context, midi, durationMs)
}
