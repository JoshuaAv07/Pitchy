import { sampleKey } from './samples.ts'
import type { PlayNoteRequest } from './types.ts'

const DB_NAME = 'pitchy.samples.v1'
const STORE_NAME = 'recordings'

export interface StoredSample {
  key: string
  instrument: PlayNoteRequest['instrument']
  stringIndex: number
  midi: number
  mimeType: string
  recordedAt: string
  blob: Blob
}

function canUseIndexedDb(): boolean {
  return typeof indexedDB !== 'undefined'
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1)
    request.onupgradeneeded = () => {
      const db = request.result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'key' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Could not open sample store'))
  })
}

function requestToPromise<T>(request: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('Sample store request failed'))
  })
}

export async function getStoredSample(
  request: Pick<PlayNoteRequest, 'instrument' | 'stringIndex' | 'midi'>,
): Promise<StoredSample | null> {
  if (!canUseIndexedDb()) {
    return null
  }
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const stored = await requestToPromise(
      tx.objectStore(STORE_NAME).get(sampleKey(request.instrument, request.stringIndex, request.midi)),
    )
    return (stored as StoredSample | undefined) ?? null
  } finally {
    db.close()
  }
}

export async function saveStoredSample(
  request: Pick<PlayNoteRequest, 'instrument' | 'stringIndex' | 'midi'>,
  blob: Blob,
): Promise<StoredSample> {
  if (!canUseIndexedDb()) {
    throw new Error('Sample recording storage is not available in this browser')
  }
  const record: StoredSample = {
    key: sampleKey(request.instrument, request.stringIndex, request.midi),
    instrument: request.instrument,
    stringIndex: request.stringIndex,
    midi: request.midi,
    mimeType: blob.type || 'audio/webm',
    recordedAt: new Date().toISOString(),
    blob,
  }
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    await requestToPromise(tx.objectStore(STORE_NAME).put(record))
    return record
  } finally {
    db.close()
  }
}

export async function deleteStoredSample(
  request: Pick<PlayNoteRequest, 'instrument' | 'stringIndex' | 'midi'>,
): Promise<void> {
  if (!canUseIndexedDb()) {
    return
  }
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    await requestToPromise(
      tx.objectStore(STORE_NAME).delete(
        sampleKey(request.instrument, request.stringIndex, request.midi),
      ),
    )
  } finally {
    db.close()
  }
}

export async function listStoredSamples(): Promise<StoredSample[]> {
  if (!canUseIndexedDb()) {
    return []
  }
  const db = await openDb()
  try {
    const tx = db.transaction(STORE_NAME, 'readonly')
    const records = await requestToPromise(tx.objectStore(STORE_NAME).getAll())
    return records as StoredSample[]
  } finally {
    db.close()
  }
}
