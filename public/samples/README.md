# Guitar and bass samples

Pitchy can play real recorded notes. Until a sample exists, it falls back to the built-in synth.

Each file is one pluck of one string at one MIDI pitch. The same pitch on two strings needs two files, because the guitar does not sound the same on every string.

## File layout

```
public/samples/
  manifest.json
  guitar/string-6/040.wav
  guitar/string-1/064.wav
  bass/string-4/028.wav
```

- `string-6` is the thickest guitar string (low E in standard tuning).
- `string-1` is the thin high E string.
- Bass uses `string-4` (low E) through `string-1` (G).
- The file name is the MIDI number, padded to 3 digits: middle C is `060.wav`.

MIDI for a fretted note is `open-string MIDI + fret`. Standard guitar examples:

| String | Open note | Open MIDI | 5th fret |
| --- | --- | --- | --- |
| 6 | E2 | 40 | 45 |
| 5 | A2 | 45 | 50 |
| 4 | D3 | 50 | 55 |
| 3 | G3 | 55 | 60 |
| 2 | B3 | 59 | 64 |
| 1 | E4 | 64 | 69 |

Record every fret you want the app to hear, including open strings. Alternate tunings reuse the same string + MIDI file when that pitch exists on that string.

## Recording tips

- WAV, mono, 44.1 kHz or 48 kHz
- One note per file, with the natural decay
- Quiet room, no extra processing if you can avoid it
- Keep levels consistent across strings

After adding files, rebuild the index:

```bash
npm run samples:index
```

That writes `manifest.json`. Commit both the WAV files and the updated manifest.

## In-app recording

`src/audio/recorder.ts` and `src/audio/sampleStore.ts` are ready for a future recording screen. Local takes can be saved in the browser and will play before bundled files. Shipping a take to everyone still means exporting a WAV into this folder and running `npm run samples:index`.
