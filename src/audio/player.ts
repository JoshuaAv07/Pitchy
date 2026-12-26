import { midiToFrequency } from '../music/notes.ts'
import { loadBundledSample } from './samples.ts'
import type { PlayNoteRequest } from './types.ts'

const SAMPLE_TARGET_PEAK = 0.9
const SAMPLE_MAX_BOOST = 40
const STOP_FADE_SECONDS = 0.03

interface ActiveVoice {
  source: AudioScheduledSourceNode
  gain: GainNode
}

let audioContext: AudioContext | null = null
let masterGain: GainNode | null = null
let playbackVolume = 1
let activeVoice: ActiveVoice | null = null
let playGeneration = 0

function getContext(): AudioContext {
  if (!audioContext) {
    audioContext = new AudioContext()
  }
  return audioContext
}

function getMaster(context: AudioContext): GainNode {
  if (!masterGain) {
    masterGain = context.createGain()
    masterGain.gain.value = playbackVolume
    masterGain.connect(context.destination)
  }
  return masterGain
}

async function resumeContext(context: AudioContext): Promise<void> {
  if (context.state === 'suspended') {
    await context.resume()
  }
}

function bufferPeak(buffer: AudioBuffer): number {
  let peak = 0
  for (let channel = 0; channel < buffer.numberOfChannels; channel += 1) {
    const data = buffer.getChannelData(channel)
    for (let index = 0; index < data.length; index += 1) {
      const amplitude = Math.abs(data[index])
      if (amplitude > peak) {
        peak = amplitude
      }
    }
  }
  return peak
}

function sampleMakeupGain(buffer: AudioBuffer): number {
  const peak = bufferPeak(buffer)
  if (peak < 0.0001) {
    return 1
  }
  return Math.min(SAMPLE_MAX_BOOST, SAMPLE_TARGET_PEAK / peak)
}

function stopActiveVoice(context: AudioContext): void {
  if (!activeVoice) {
    return
  }

  const voice = activeVoice
  activeVoice = null
  const now = context.currentTime
  const current = Math.max(voice.gain.gain.value, 0.0001)

  try {
    voice.gain.gain.cancelScheduledValues(now)
    voice.gain.gain.setValueAtTime(current, now)
    voice.gain.gain.linearRampToValueAtTime(0.0001, now + STOP_FADE_SECONDS)
    voice.source.stop(now + STOP_FADE_SECONDS + 0.01)
  } catch {
    // The previous note may already have ended.
  }
}

function rememberVoice(source: AudioScheduledSourceNode, gain: GainNode): void {
  activeVoice = { source, gain }
  source.addEventListener('ended', () => {
    if (activeVoice?.source === source) {
      activeVoice = null
    }
  })
}

export function setPlaybackVolume(volume: number): void {
  playbackVolume = Math.min(1, Math.max(0, volume))
  if (masterGain && audioContext) {
    masterGain.gain.setTargetAtTime(playbackVolume, audioContext.currentTime, 0.01)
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
  gain.connect(getMaster(context))
  oscillator.start()
  oscillator.stop(context.currentTime + durationMs / 1000 + 0.02)
  rememberVoice(oscillator, gain)
}

function playBuffer(context: AudioContext, buffer: AudioBuffer): void {
  const source = context.createBufferSource()
  const gain = context.createGain()
  source.buffer = buffer
  gain.gain.value = sampleMakeupGain(buffer)
  source.connect(gain)
  gain.connect(getMaster(context))
  source.start()
  rememberVoice(source, gain)
}

export async function playNote(request: PlayNoteRequest): Promise<void> {
  const generation = ++playGeneration
  const context = getContext()
  await resumeContext(context)
  if (generation !== playGeneration) {
    return
  }

  stopActiveVoice(context)

  const bundled = await loadBundledSample(context, request)
  if (generation !== playGeneration) {
    return
  }

  if (bundled) {
    playBuffer(context, bundled)
    return
  }

  playSynth(context, request.midi, request.durationMs ?? 700)
}

export async function playMidi(midi: number, durationMs = 700): Promise<void> {
  const generation = ++playGeneration
  const context = getContext()
  await resumeContext(context)
  if (generation !== playGeneration) {
    return
  }
  stopActiveVoice(context)
  playSynth(context, midi, durationMs)
}
