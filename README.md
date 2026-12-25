# Pitchy

Pitchy is a browser game for learning guitar and bass notes across frets, strings, and tunings.

## Run

```bash
npm install
npm run dev
```

## Test

```bash
npm test
```

## Recorded guitar notes

Hearing currently uses a synth until real samples are added. Drop WAV files into `public/samples/` using the names in `public/samples/README.md`.

`f02-E2.wav` means fret 2, note E2. Each sample is one tuning, one string, and one fret.

## Deploy on Vercel

Pitchy is a static Vite app. Import the repository in Vercel, or run `npx vercel`.

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Client routes such as `/play/hear` are rewritten to `index.html`

No environment variables are required. Progress stays in the browser.
