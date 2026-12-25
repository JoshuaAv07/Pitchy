# Guitar and bass samples

Drop WAV files into these folders. Pitchy looks up each note by tuning, string, and fret. If a file is missing, it uses the synth.

Record each active tuning separately. The same pitch on the same string can sit on different frets in different tunings.

## File names

`f02-E2.wav` means:

- `f02` = fret 2
- `E2` = the note E in octave 2

More examples:

| File | Meaning |
| --- | --- |
| `f00-E2.wav` | Open string, E2 |
| `f02-E2.wav` | Fret 2, E2 |
| `f01-Fs2.wav` | Fret 1, F#2 |
| `f12-E3.wav` | Fret 12, E3 |

Sharps use `s` instead of `#`, so F# is `Fs` and C# is `Cs`.

## Folders

```
public/samples/
  guitar/standard/string-6/f00-E2.wav
  guitar/drop-d/string-6/f02-E2.wav
  bass/standard/string-4/f00-E1.wav
```

- Active tunings: `standard`, `drop-d`, `eb`, `d-standard`, `drop-c`
- `string-6` is the thickest guitar string. `string-1` is the thin high E
- Bass uses `string-4` through `string-1`

Put the WAV in the matching folder and refresh the app. No extra index step is needed.

## Recording tips

- WAV, mono
- One note per file, with the natural decay
- Keep levels consistent across strings
