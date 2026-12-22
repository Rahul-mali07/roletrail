# RoleTrail

A personal job application tracker for candidates who need to see which roles are still active and where interviews are coming up.

![RoleTrail application history with fictional examples](preview.png)

## Run locally

Use Node.js 24 and npm. From the repository root, run:

```sh
npm ci
npm start
```

Open http://127.0.0.1:3000. Keep the terminal open and press Ctrl+C to stop.
The default setup starts a real MongoDB 8.2.6 process and stores records under `.data/`. The first launch requires internet access to download the MongoDB binary unless already cached. For an existing MongoDB database, set the environment variable `MONGODB_URI` before starting, for example in PowerShell:

```powershell
$env:MONGODB_URI = "mongodb://127.0.0.1:27017/roletrail"
npm start
```

## Walkthrough

1. Select **Add application** and enter a company, role and date. The initial stage is Applied.
2. Choose **Edit** to move a role to Interview, Offer or Closed. The stage totals update after saving.
3. Select a stage and search by company or role. Select All and clear the search to restore the full history.
4. Delete an entry and confirm the prompt to permanently remove it.

## How it works

- React in `client.jsx` handles the form, filters, counts and network errors. esbuild bundles it into the static directory.
- Node.js in `server.js` connects to MongoDB and starts Express on localhost.
- `app.js` exposes GET and POST at `/api/jobs` and PUT and DELETE at `/api/jobs/:id`. Only company, role, date and status are accepted for storage. The API checks trimmed names, calendar dates, allowed stages and MongoDB IDs.
- MongoDB stores one document per application in the jobs collection. ISO date strings preserve the calendar day without timezone conversions.

## Verification

Run `npm test` for API and database checks covering invalid fields, creation, update, retrieval, deletion and missing records.
Run `npm run build` followed by `node demo.js` with Google Chrome installed for the Playwright workflow and a fresh screenshot. Both tests use temporary MongoDB databases separate from personal records.

## Limitations

Designed for one person on localhost. There is no authentication or user isolation. Keep the server private. Filtering happens in the browser and loads the entire collection, so this design suits small personal lists.

## AI development disclosure

OpenAI Codex assisted with the React form and filters, Express validation and MongoDB operations, and automated API and browser tests. The tests are included for reproducibility. Code0 was not used in this version.
