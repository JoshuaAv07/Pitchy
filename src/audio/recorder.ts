import type { NoteRecorder } from './types.ts'

export function isRecordingSupported(): boolean {
  return (
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined'
  )
}

function preferredMimeType(): string | undefined {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4', 'audio/ogg']
  return candidates.find((type) => MediaRecorder.isTypeSupported(type))
}

export async function startNoteRecording(): Promise<NoteRecorder> {
  if (!isRecordingSupported()) {
    throw new Error('This browser cannot record guitar samples')
  }

  const stream = await navigator.mediaDevices.getUserMedia({
    audio: {
      echoCancellation: false,
      noiseSuppression: false,
      autoGainControl: false,
    },
  })
  const mimeType = preferredMimeType()
  const recorder = mimeType ? new MediaRecorder(stream, { mimeType }) : new MediaRecorder(stream)
  const chunks: Blob[] = []

  recorder.addEventListener('dataavailable', (event) => {
    if (event.data.size > 0) {
      chunks.push(event.data)
    }
  })

  const stopped = new Promise<Blob>((resolve, reject) => {
    recorder.addEventListener('stop', () => {
      stream.getTracks().forEach((track) => track.stop())
      resolve(new Blob(chunks, { type: recorder.mimeType || 'audio/webm' }))
    })
    recorder.addEventListener('error', () => {
      stream.getTracks().forEach((track) => track.stop())
      reject(new Error('Recording failed'))
    })
  })

  recorder.start()

  return {
    stop: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop()
      }
      return stopped
    },
    cancel: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop()
      }
      stream.getTracks().forEach((track) => track.stop())
    },
  }
}
