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

## Deploy on Vercel

Pitchy is a static Vite app. Import the repository in Vercel, or run `npx vercel`.

- Framework: Vite
- Build command: `npm run build`
- Output directory: `dist`
- Client routes such as `/play/hear` are rewritten to `index.html`

No environment variables are required. Progress stays in the browser.
