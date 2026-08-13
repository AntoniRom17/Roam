# Roam

Roam is a private, local-first, iPhone-first personal travel operating system. It keeps the next useful detail—an itinerary item, hotel address, reservation confirmation, packing task, or travel document—close at hand before, during, and after a trip.

> Everything for the trip, exactly when you need it.

![Roam social preview](public/og.png)

## What Roam includes

- A contextual Today screen for current and upcoming trips
- Upcoming, current, and past trip libraries
- Fast trip creation and a dedicated dashboard for every trip
- Date-grouped itineraries with timed, untimed, and all-day plans
- Accessible itinerary reordering controls
- Offline flight, lodging, reservation, and ground-transport records
- Large, readable confirmation numbers
- Saved places with category, priority, visited, and favorite states
- Packing lists, progress, reusable templates, and pre-departure checklists
- Pinned and favorite trip notes
- A local document vault for PDFs, images, and text files
- Compressed local trip photos and favorite memories
- Instant search across destinations, plans, confirmations, flights, places, packing, and notes
- Complete ZIP backup export with validated merge or replace restoration
- Browser storage reporting and guarded data deletion
- System, light, and dark appearance modes
- Install guidance for iPhone Safari and standalone mode
- A generated offline application shell with route-level code splitting

Roam does not claim live flight status, live gates, live maps, exchange rates, hotel availability, or background cloud synchronization. It presents user-entered information reliably offline.

## Primary travel workflow

```text
Open Roam
  → see the active or next trip
  → see what happens next
  → open its confirmation, location, or notes
  → keep traveling
```

Before a trip, Today emphasizes countdown, packing progress, the next flight, and the first stay. During a trip, it switches to the current trip day and today’s chronological itinerary. Past trips remain intact as a travel archive.

## Technology

- React 19 and strict TypeScript
- Vite 8
- React Router with route-level lazy loading
- Dexie and IndexedDB
- date-fns
- Lucide React
- JSZip
- browser-image-compression
- Vite PWA and Workbox
- Vitest, Testing Library, fake-indexeddb, and Playwright
- Modern CSS with semantic design tokens

There is no backend, API server, account system, cloud database, or required external runtime service.

## Getting started

Requirements: Node.js 22 or a compatible current LTS release.

```bash
npm install
npm run dev
```

The development server prints the local URL. Open it in a browser, complete the short onboarding flow, and create a trip.

### Commands

```bash
npm run dev            # development server
npm run typecheck      # strict TypeScript
npm run lint           # ESLint, zero warnings
npm test               # unit and repository integration tests
npm run test:coverage  # coverage report
npm run test:e2e       # iPhone-size and desktop browser journeys
npm run build          # production PWA build in dist/
npm run preview        # preview the production build
```

The checked-in browser configuration uses installed Microsoft Edge for deterministic Windows runs at an iPhone viewport and a desktop viewport. To validate with Playwright’s bundled Chromium or WebKit instead, install those runtimes and adjust `playwright.config.ts`:

```bash
npx playwright install chromium webkit
```

## Architecture

```text
React UI and feature routes
          ↓
Hooks and application services
          ↓
Typed repositories
          ↓
Dexie / IndexedDB
```

Components do not call arbitrary browser database APIs. Repositories own CRUD, transactions, linked-record behavior, and cascade cleanup. Services own cross-table concerns such as search, backups, image preparation, storage estimates, and preferences.

### Source layout

```text
src/
  app/             providers, router, application shell
  components/      common controls, sheets, navigation
  db/              Dexie database, schema versions, migrations
  features/        route-level product areas
  hooks/           live trip and object URL hooks
  lib/             dates, records, IDs, form helpers
  repositories/    typed persistence boundaries
  services/        backup, files, search, storage, preferences
  styles/          tokens, base, layout, feature styles
  test/            shared browser-like test setup
  types/           domain and backup contracts
e2e/               browser journeys
docs/              implementation plan and brand source
public/            PWA icons and social preview
```

The detailed product and engineering plan is in [`docs/IMPLEMENTATION_PLAN.md`](docs/IMPLEMENTATION_PLAN.md).

## IndexedDB design

The database is named `roam`. Its current schema version is 2.

| Table | Purpose | Important indexes |
| --- | --- | --- |
| `trips` | destination, dates, timezone, type, state | dates, favorite, archived |
| `itineraryItems` | chronological trip plans | trip, date, rank, linked place/reservation |
| `places` | saved and visited places | trip, category, priority, favorite |
| `reservations` | restaurants, tickets, tours, activities | trip, date, linked itinerary item |
| `flights` | user-entered flight details | trip, departure date |
| `lodging` | hotels and other stays | trip, check-in/out |
| `transportation` | trains, buses, ferries, cars, transfers | trip, date |
| `packingLists`, `packingItems` | trip packing and progress | trip, list, rank, packed |
| `packingTemplates`, `packingTemplateItems` | reusable local presets | template, rank |
| `checklists`, `checklistItems` | pre-departure tasks | trip, checklist, completion |
| `notes` | trip notes | trip, pinned, favorite |
| `documents` | local document metadata and Blob bytes | trip, category |
| `photos` | display images and thumbnails | trip, favorite, taken date |
| `categories` | custom local categories | scope, name |

Every persistent record uses a UUID and `createdAt`/`updatedAt` audit timestamps. Trip dates and wall-clock travel times remain explicit ISO strings to avoid accidental timezone conversion.

### Migrations

Dexie versions declare both stores and an upgrade function. Version 2 adds compound indexes for common itinerary, reservation, place, and packing queries, and normalizes early records with safe defaults. New migrations should be additive, transactional, idempotent, tested against an older database, and documented here. Backup format versions remain independent from database schema versions.

## Offline and PWA behavior

`vite-plugin-pwa` creates a Workbox service worker during `npm run build`.

- Hashed JavaScript and CSS chunks, HTML, icons, and manifest data are precached.
- Navigations fall back to `index.html` for the client router.
- The application has no external data dependency after the first successful load.
- IndexedDB data remains readable and editable without connectivity.
- The manifest uses standalone display, portrait-first orientation, maskable artwork, shortcuts, and iOS metadata.
- The large original brand source stays outside the deployed cache; optimized icon sizes are shipped.

Offline status never disables local editing. An unavailable network changes only network-dependent browser behavior, not Roam’s core features.

## iPhone installation

1. Deploy Roam over HTTPS.
2. Open it in Safari on the iPhone.
3. Tap Share.
4. Choose **Add to Home Screen**.
5. Tap **Add**.

The app uses `viewport-fit=cover`, all four safe-area inset variables, dynamic viewport units, Home-indicator padding, 44px-or-larger primary targets, and mobile-sheet scrolling. Landscape receives a compact navigation treatment.

## Photos and documents

Photo import validates the file type and size, compresses the display image in a web worker, creates a small thumbnail, and stores both Blobs in IndexedDB. Object URLs exist only while an image is mounted and are revoked during cleanup.

The document vault accepts PDF, common web-image, and plain-text files up to 20 MB. The browser’s storage quota still applies. Unsupported, oversized, failed, or quota-constrained files produce a human-readable error.

## Backup format

A full export is named like `roam-backup-2026-08-12.zip` and contains:

```text
metadata.json
data.json
photos/
documents/
```

Metadata records the app version, database schema version, backup format version, creation timestamp, and record count. Data JSON contains stable IDs and blob paths. Import validates the app identity, supported versions, table shape, record IDs, trip relationships, and referenced files before changing IndexedDB.

- **Merge safely** preserves current data and upserts stable IDs.
- **Replace existing Roam** clears the local database inside the restore transaction and requires an explicit destructive action.

Roam never silently wipes current data during import.

## Privacy model

- No account is required.
- Trip data is stored in IndexedDB on the current browser profile.
- Roam has no server that receives trip records.
- Local files remain on the device unless intentionally exported or shared.
- Clearing Safari/site data can remove Roam.
- Device/browser security protects the local store; Roam does not claim end-to-end encryption.
- Periodic ZIP exports are strongly recommended.

## Netlify deployment

The repository is ready to connect directly to Netlify.

```text
Repository:        https://github.com/AntoniRom17/Roam
Build command:     npm run build
Publish directory: dist
```

`netlify.toml` defines the build, SPA fallback, content types, service-worker revalidation, immutable hashed-asset caching, and a restrictive security-header baseline.

Deployment steps:

1. In Netlify, choose **Add new site → Import an existing project**.
2. Select GitHub and `AntoniRom17/Roam`.
3. Netlify reads `netlify.toml`; confirm `npm run build` and `dist`.
4. Deploy.
5. Open a nested route such as `/trips`, refresh it, and confirm the SPA fallback.
6. On iPhone Safari, open the HTTPS site once and add it to the Home Screen.

No environment variables, Functions, serverless APIs, or external databases are required.

## Testing and verification

The automated suite covers:

- trip creation and editing repositories
- current/upcoming/past classification and trip-day calculation
- itinerary persistence, chronological ordering, date queries, and linked reservations
- flight and lodging persistence
- packing progress and reusable templates
- cascade deletion
- search normalization, confirmations, and ranking
- backup structure, versions, references, and blob validation
- theme and onboarding persistence
- first launch → trip creation → itinerary entry → refresh persistence
- direct SPA routes and PWA manifest delivery

The production checklist also includes strict TypeScript, lint with zero warnings, a production build, manifest/service-worker inspection, iPhone portrait and compact-landscape visual review, safe-area/nav overlap checks, dark-mode review, and browser console review.

## Screenshot slots

The social preview above is production artwork. When a hosted Netlify URL is available, add device captures here without changing application behavior:

| Today | Trip dashboard | Itinerary |
| --- | --- | --- |
| iPhone portrait capture | iPhone portrait capture | iPhone portrait capture |

## Known limitations

- Data does not synchronize between devices; backups are the portability mechanism.
- Browser storage quotas and Safari site-data cleanup can remove local files.
- HEIC/HEIF decoding depends on browser support; JPEG, PNG, and WebP are the most reliable imports.
- Roam does not provide live flight status, maps, navigation, weather, or exchange rates.
- Automated CI uses an iPhone-sized Chromium viewport by default; final release acceptance should also be checked on a physical current iPhone in Safari.

## Future extensions

- Optional end-to-end encrypted device synchronization
- Shareable, redacted trip exports
- Calendar-file import and export
- Smarter duplicate detection during backup merge
- Opt-in integrations for live travel data with clear offline fallbacks
- Enhanced memory layouts and trip-specific printable summaries

## Repository

GitHub: <https://github.com/AntoniRom17/Roam.git>

Roam is intentionally frontend-only and local-first.
