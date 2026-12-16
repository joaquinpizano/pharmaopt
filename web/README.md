# PharmaOpt web application

This Next.js application is a presentation layer over the validated PharmaOpt
2025 cohort. It does not retrain models or change the Python analytics
pipeline.

## Local development

```powershell
cd web
npm ci
npm run dev
```

Open http://localhost:3000.

Windows users can also double-click [`Launch PharmaOpt.bat`](../Launch%20PharmaOpt.bat)
from the repository root. It finds Node.js, installs missing dependencies from the
lockfile, reuses a running PharmaOpt server, and selects another free port when
port 3000 belongs to another application. The PowerShell helper remembers the
selected port, serializes simultaneous launches, binds the server to localhost,
and saves startup logs in `%TEMP%/pharmaopt-<checkout hash>/`. It needs no
administrator permissions. Startup errors include the log location. For checks
without opening a browser, run `powershell -NoProfile -ExecutionPolicy Bypass
-File scripts/launch_pharmaopt.ps1 -NoBrowser` from the repository root.

## Validation

```powershell
npm run typecheck
npm run lint
npm test
npm run build
```

## Vercel deployment

1. Import the repository in Vercel.
2. Set the project **Root Directory** to `web`.
3. Use the default Next.js framework preset.
4. Build command: `npm run build`.
5. No environment variables are required for the public research prototype.
6. Confirm the server-only `web/data/pharmaopt_packages.csv.gz` export is
   included in the deployment and is not exposed as a static public asset.

The package API reads the compressed export only on the server and returns
bounded pages. It never sends the full cohort to the browser.

The API uses the Node.js runtime; do not configure static export or Edge runtime.
The export is included in the `/api/packages` server bundle through
`outputFileTracingIncludes`. It is approximately 6 MB compressed; the API
parses it lazily and caches the ranked records in process memory. This is
appropriate for a research prototype, but a production-scale deployment
should move querying to a database or precomputed index if cold starts,
memory, or serverless bundle limits become material. Both rankings share package
records; only their sort order is cached separately. API failures return a generic
message, with diagnostic details confined to server logs. Pages contain at most
50 records. The API is intentionally public: bounded pagination limits individual
responses, but does not prevent someone from collecting the public cohort over
multiple requests. No credentials or private patient records are required.

Local production verification on November 12, 2026 measured a 13,470,273-byte
traced package API bundle including the 6,146,760-byte gzip, about 353 MB process
working set after querying both models, a 1.3-second initial request, and roughly
10 ms warm unfiltered requests. A name search took 129 ms. These are local
measurements, not serverless guarantees. The gzip URL returns 404; paginated API
records remain public. Confirm cold start, peak memory, and concurrent search
latency in Vercel after deployment approval.

Vercel settings: root `web`, Next.js preset, install `npm ci`, build
`npm run build`, default Next.js output directory, no environment variables.
Keep `data/` out of `public/`. The compressed file is a traced runtime input;
its decompressed CSV occupies memory and is not a separate deployment asset.
The local traced bundle is well below the documented standard 250 MB function
bundle limit. Review the current [function limits](https://vercel.com/docs/functions/limitations)
and [Next.js tracing guidance](https://nextjs.org/docs/app/api-reference/config/next-config-js/output)
when creating the Vercel project. No deployment was performed.

## Sharing and release checks

For Windows, extract the entire PharmaOpt source ZIP to a writable folder,
install Node.js 22 LTS with npm and double-click Launch PharmaOpt.bat.
First launch requires internet for npm ci. Keep this development server local.
Other systems can run npm ci, npm run build and npm start -- -H 127.0.0.1
from web. The included cohort needs no Python installation or remote database.

The plan CSV summarizes the full cohort cutoff and hypothetical costs.
Explorer CSV includes only checked NDCs across pages and filters, in check
order. Model changes clear checks. Import NDC as text in spreadsheets.
Formula-like text receives a protective apostrophe. Saved settings stay in
this browser on this origin. Checks and searches are never saved as settings.
Search terms travel in request URLs, so avoid patient or confidential data.

For an approved preview, sign in at https://vercel.com/login with GitHub,
complete verification and authorize the pharmaopt repository. Use the settings
above with the approved web revision. The default main branch lacks web/.
Alternatively run npx vercel login then, from web, npx vercel (only after
approval). Confirm preview protection before sharing. Check /api/health,
the first and repeated /api/packages requests, both models, concurrent searches,
logs, peak memory and downloads on mobile before production promotion.
Confirm the gzip URL returns 404. Share the production URL after approval.

[Vercel Hobby](https://vercel.com/docs/plans/hobby) is for personal,
noncommercial use and offers [2 GB functions](https://vercel.com/docs/functions/configuring-functions/memory).
[Render Free](https://render.com/docs/free) supports Node with root web,
build npm ci && npm run build and start npm start -- -H 0.0.0.0.
Its [512 MB allocation](https://render.com/pricing) leaves less headroom
during CSV parsing. After 15 idle minutes wake-up can take about a minute.
Recheck terms and quotas before release.

On December 16, 2026 both npm audit and npm audit --omit=dev reported zero
findings after compatible lockfile updates. Repeat both for each release.

## Brand assets

- [Official artwork](./public/pharmaopt.png) supplies the header asset `public/wordmark.webp` and the [sharing thumbnail](./public/pharmaopt-share.png).
- The modular symbol appears in `src/app/icon.png`, `public/apple-touch-icon.png` and the Windows shortcut icon `public/logo.ico`.
