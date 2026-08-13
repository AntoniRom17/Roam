# Roam implementation plan

## Product architecture

Roam is a frontend-only, device-local travel operating system. The application is a React single-page app delivered as an installable PWA. IndexedDB is the authoritative store for travel records and binary attachments; localStorage is limited to appearance, onboarding, display preferences, and the last active trip. The UI depends on application services and typed repositories rather than calling IndexedDB directly.

The product is optimized around a single question: “What do I need for this trip right now?” The Today route derives its state from the calendar and the user's active or next trip, then promotes the next itinerary item, flight, lodging, reservation confirmations, and preparation progress.

## Core user flows

1. First launch → brief privacy-first onboarding → create or explore a sample trip.
2. Create trip with destination and dates → land on its dashboard → add itinerary, transport, stays, places, reservations, packing, notes, documents, and memories.
3. Open Today before or during travel → see countdown or trip day → open the next relevant item with confirmation and location details.
4. Add items from contextual quick actions → complete a compact mobile sheet → optionally expand advanced details.
5. Reorder itinerary items by accessible move buttons; pointer drag can remain an enhancement, never the only control.
6. Search all locally stored records and confirmation numbers from one screen.
7. Export a full ZIP backup → inspect metadata and data → later import with merge or explicit replace confirmation.
8. Complete a trip → retain it as a rich past-trip archive with favorites and memories.

## Information architecture and routes

The persistent bottom navigation contains Today, Trips, Places, Packing, and More. Search is available from every top-level header.

- `/` redirects to `/today`.
- `/onboarding` introduces the product and local-only privacy model.
- `/today` is the contextual travel dashboard.
- `/trips` groups current, upcoming, and past trips.
- `/trips/new` creates a trip without a forced wizard.
- `/trips/:tripId` is the trip dashboard.
- `/trips/:tripId/itinerary` shows date-grouped plans and editing controls.
- `/trips/:tripId/transport`, `/stays`, `/reservations`, `/places`, `/packing`, `/notes`, `/documents`, and `/memories` expose focused trip tools.
- `/places` and `/packing` aggregate records for the active trip while preserving an easy trip switcher.
- `/search` searches across all indexed travel content.
- `/more`, `/backup`, `/storage`, `/install`, `/privacy`, and `/about` contain settings and data controls.

## Technology stack

- React 19 + strict TypeScript + Vite.
- React Router for route-level code splitting and history routing.
- Dexie + `dexie-react-hooks` for versioned IndexedDB access.
- date-fns for trip-state and display calculations.
- Lucide React for consistent accessible icons.
- JSZip for portable backups containing JSON and blob files.
- `browser-image-compression` for memory-conscious iPhone photo intake.
- Vite PWA/Workbox for the precached offline shell and runtime asset handling.
- Vitest, Testing Library, fake-indexeddb, and Playwright for layered tests.
- Modern CSS with tokens; no component-framework dependency.

## Folder architecture

```text
src/
  app/                 router, providers, shell
  components/          shared cards, fields, sheets, navigation
  db/                  Dexie schema, versions, migrations
  repositories/        typed persistence boundaries
  services/            search, backup, images, storage, trip derivations
  features/            route-level feature modules
  hooks/                data and preference hooks
  lib/                  dates, IDs, validation, formatting
  styles/               tokens, reset, app layout, components
  types/                domain entities and backup contracts
```

## Design system

Roam uses a quiet editorial palette: warm limestone backgrounds, ink text, mineral-green accent, restrained amber for preparation, and red only for destructive states. Cards use large radii, hairline borders, shallow shadows, and generous vertical rhythm. Dates are the dominant typographic anchor; confirmation numbers use a readable tabular treatment. Motion is short and spatial, with a reduced-motion override.

Theme mode supports System, Light, and Dark and is persisted in localStorage. The UI uses semantic tokens for background, elevated surfaces, inset surfaces, text, muted text, separators, accent, accent contrast, success, warning, danger, focus, shadow, spacing, radii, type scale, safe areas, navigation height, and animation.

## IndexedDB schema and relationships

The database begins at schema version 1 with UUID primary keys and explicit `tripId` indexes. Records include audit timestamps and use ISO date/time strings so local travel intent is preserved without accidental timezone conversion.

- `trips`: destination, dates, timezone, type, secondary destinations, notes, cover asset, favorite, archived.
- `itineraryItems`: trip/date/time, category, place/reservation links, location, confirmation, cost, notes, rank.
- `places`: trip, name, category, address, neighborhood, coordinates, priority, visited, favorite, notes.
- `reservations`: trip, type, date/time, location, party size, confirmation, notes, URL, optional linked itinerary item.
- `flights`: trip, airline/number, airports, local dates/times, terminal, gate, seat, cabin, confirmation, notes.
- `lodging`: trip, property, address, local check-in/out, confirmation, room, phone, notes, URL.
- `transportation`: trip, mode, origin/destination, date/time, provider, confirmation, notes.
- `packingLists` and `packingItems`: trip-scoped lists, categories, quantities, packed state, reusable template provenance.
- `packingTemplates` and `packingTemplateItems`: reusable local presets.
- `checklists` and `checklistItems`: pre-departure tasks and completion state.
- `notes`: trip-scoped titled notes with pinned/favorite flags.
- `documents` and `photos`: metadata plus Blob payloads and thumbnails stored in IndexedDB.
- `categories`: user-defined itinerary/place categories.

Version upgrades are additive. Each Dexie version declares stores and an idempotent upgrade function. Migrations normalize old records in a transaction, never discard unknown data, and are covered by tests. Schema and backup format versions are independent.

## Itinerary architecture

Itinerary queries use the compound `[tripId+date]` index, then sort all-day/untimed/timed records by time and stable fractional rank. Date groups span the trip even when empty. Creating a reservation can create one linked itinerary item in the same transaction. Updating either side is coordinated by a service to avoid duplicate domain data. Reorder operations update rank only within the date group and expose Move Earlier/Later controls.

## Images and documents

Uploaded images are validated by MIME type and size, corrected/compressed in-browser, and stored as a full display image plus a small thumbnail. Object URLs are created only while visible and revoked on cleanup. Documents are stored as Blobs with filename, MIME type, size, and timestamps. File-open/download actions degrade with clear errors if the browser blocks a format. Quota errors trigger backup/storage guidance.

## Search strategy

Search builds a normalized in-memory index from Dexie live queries. Each record contributes a display title, subtitle, route, kind, keywords, and normalized tokens. Queries match substrings across destinations, numbers, addresses, notes, packing items, flight codes, and confirmations. Result ranking prioritizes exact and prefix matches, then favorites and upcoming trips. The data volume is personal-scale, so this avoids a heavyweight search dependency while remaining instantaneous.

## Backup and import

Backup format version 1 is a ZIP containing `metadata.json`, `data.json`, `photos/`, and `documents/`. Metadata records app name/version, schema version, format version, and creation timestamp. Data is pure JSON with blob references. Import parses into memory first, validates structure, versions, entity IDs, trip references, file references, and duplicate IDs, then shows a summary. Merge uses stable IDs and resolves conflicts by the newest `updatedAt`; replace requires typed destructive confirmation and executes atomically.

## Offline and PWA architecture

Vite PWA generates a Workbox service worker. Hashed application assets are precached; navigations fall back to the app shell. Fonts are system-local. There are no runtime API dependencies. The app listens for online/offline transitions only to explain status—it never disables local actions. New service workers prompt for a controlled refresh. Manifest metadata includes standalone display, portrait preference, maskable icons, theme colors, shortcuts, and iOS metadata.

## iPhone behavior

The shell uses `viewport-fit=cover`, all four safe-area environment variables, a fixed translucent bottom bar, and content padding equal to the navigation height plus the Home indicator. Sheets anchor above the keyboard using dynamic viewport units; forms keep the active control visible and never place required actions under the keyboard. Touch targets are at least 44px. Landscape switches to a compact rail when space permits. Long names and confirmation codes wrap without overflow.

## Accessibility

Every route has a single main heading and landmark. Icon buttons have text alternatives. Sheets use native dialog semantics, focus trapping, Escape dismissal, and focus restoration. Form errors are associated with fields and announced. Focus rings remain visible. Color is never the only state signal. Reordering has labeled buttons and live-region feedback. Reduced motion and high-contrast preferences are respected.

## Performance

Route modules are lazy loaded. Queries are scoped by indexed trip IDs. Lists use stable keys and memoized derived groups. Images use thumbnails, lazy decoding, conservative size limits, and revoked object URLs. Search work is deferred during typing. The dependency budget stays narrow and the production bundle is inspected during final verification.

## Testing strategy

- Unit: date classification/day calculation, sorting/ranking, validation, search ranking, packing progress, backup validation.
- Repository: CRUD, cascade deletion, transactions, migrations, linked reservations, flight/lodging persistence using fake IndexedDB.
- Component/integration: onboarding, trip create/edit, itinerary add/reorder, packing, settings/theme, import confirmation.
- End-to-end: first launch → create trip → add core travel records → use Today/search → export backup.
- Static checks: strict typecheck, ESLint, production build, PWA manifest/service worker inspection, and TODO/dead-code scan.

## Netlify deployment

`netlify.toml` runs `npm run build` and publishes `dist`. A route fallback maps extensionless paths to `index.html` while manifest, service worker, icons, and hashed assets remain direct. Headers set a restrictive baseline CSP compatible with local blobs, nosniff, referrer policy, permissions policy, and long-lived immutable caching only for hashed assets. The service worker and manifest use revalidation-friendly cache headers.

## Commit strategy and phases

Work proceeds in small verified units: foundation and quality tooling; design system and shell; persistence and repositories; trips and Today; itinerary; transport/stays/reservations; places; packing/checklists; notes/documents/photos; search; archive/memories; backup/storage; PWA/offline/install; accessibility and responsive polish; tests; documentation and deployment verification. Each unit is checked and committed with a descriptive conventional message. At least 50 commits will represent real implementation, tests, fixes, refactors, polish, and documentation.

## Final verification

Before push: install cleanly, typecheck, lint, run all unit/integration tests, run the production build, inspect generated manifest/service worker/icons, exercise critical routes, verify persistence across reload, test backup round-trip, review iPhone-width and landscape layouts, verify light/dark/system themes, check safe-area/keyboard behavior, confirm Netlify redirects/headers, scan for TODOs and dead code, verify a clean working tree, count and review commits, confirm `main` and the exact GitHub remote, then push once and verify success.
