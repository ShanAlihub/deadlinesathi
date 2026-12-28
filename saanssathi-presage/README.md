# SaansSathi — breathe to focus

A breathing-paced focus companion built for the Presage SmartSpectra SDK
Challenge (Round Two). Your breathing steers a focus orb: slow, steady
breathing keeps it centered and calm; fast or irregular breathing makes
it drift and wobble. "Saans" means breath, "Sathi" means companion.

This is a wellbeing / focus experience only. It does not diagnose, treat,
or monitor any medical condition and makes no medical claims.

## Run it

Judge/demo mode (no SDK, no API key, signals from the on-page slider,
clearly labelled as demo):

```bash
node server.mjs --demo
# open http://127.0.0.1:8711
```

Live mode (real breathing signal from your camera via SmartSpectra):

```bash
npm install @smartspectra/node-sdk
SMARTSPECTRA_API_KEY=<your-key> node server.mjs
# open http://127.0.0.1:8711
```

Get a free developer key at https://physiology.presagetech.com
(challenge code PRESAGEDEV26 for Premium, redeem by Jan 4).
The API key is read from the environment only — never commit it,
never put it in frontend code.

## How it works

- `server.mjs` — tiny Node server. In live mode it starts the
  SmartSpectra SDK (breathing + cardio + face metrics, telemetry OFF)
  and streams decoded metrics to the browser over Server-Sent Events.
  In `--demo` mode it streams labelled demo signals instead.
- `public/index.html` — the focus orb UI with an explicit consent gate
  before anything starts, a paced-breathing guide, and orb feedback
  mapped from the breathing signal.

## Consent and data handling

- Camera is used only after explicit consent, with an explanation first.
- Processing is local to the session; telemetry is off.
- No camera video or breathing data is stored, shared, or sold.
- Stop any time by closing the app or revoking camera permission.
- Non-medical: no diagnosis, treatment, or monitoring claims.

## Prize categories

Best Accessibility or Wellbeing Use, and Best Game or Interactive
Experience — your breathing literally steers what happens on screen.
