# Care Appointment Reminder

Local prototype for CUREX 2k27: **Care Appointment Reminder**. A clinic desk or family caregiver can see today’s visits, mark a reminder sent, confirm a visit, flag a missed appointment, and add a new slot. Demo data is stored in this repo. No paid API key is required.

This folder is the project root inside `10-curex-care-appointment-reminder.zip`.

This is a reminder board for a demo clinic. It does not give medical advice or replace a clinic’s official booking system.

## What you can try

1. Open the board and note two reminders due today for Meera Shah and Leela Nair.
2. Mark Meera Shah’s reminder as sent.
3. Confirm Leela Nair’s visit.
4. Add a new appointment for Dev Patel.
5. Use **Reset demo data** to restore `data/seed.json`.

## Run locally

Requirements: Node.js 18 or newer, npm.

```bash
cd curex-care-appointment-reminder
npm install
npm start
```

Then open [http://localhost:3010](http://localhost:3010).

The server listens on port **3010**. To use another port:

```bash
PORT=3456 npm start
```

No build step is required. The first start copies `data/seed.json` to `data/store.json`.

## Idea brief

Round 1 asks for a PPT. A PDF idea brief is included, plus its source.

- PDF: `docs/idea.pdf`
- Source: `docs/idea.md`

## Seeded demo data

`data/seed.json` includes Neighbourhood Care Clinic, four patients, and five appointments around 29 December 2026.

## Project layout

```text
curex-care-appointment-reminder/
  README.md
  package.json
  server.js
  data/seed.json
  public/index.html
  public/styles.css
  public/app.js
  docs/idea.md
  docs/idea.pdf
```

## GitHub Pages demo

The docs/ folder is a static copy of this app for GitHub Pages. It runs entirely in the browser. There is no Node or Python server on Pages.

The original server behavior is included in docs/static-api.js, with the seeded demo data. Requests the app would send to /api are handled in the page. Changes that the original app saved on the server are stored in this browser's localStorage, so they stay after a reload on the same browser and are not shared with anyone else. Asset paths are relative, so the demo works from https://mondaylin999-oss.github.io/care-appointment-reminder/docs/.

To publish it, set GitHub Pages to deploy from the main branch and the /docs folder. To try it locally, serve this repository folder with any static file server and open /docs/. Opening docs/index.html directly from disk may not load the scripts.

The source app at the repository root is unchanged and still runs with its own local server, as described above.
