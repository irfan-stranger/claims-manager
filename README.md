# Claims Manager

A small React + TypeScript app that helps an insurance claims adjuster decide which claims to pick up next. I built it for a frontend take-home exercise with a 3-4 hour budget.

**Repo:** https://github.com/Yirfan-stranger/claims-manager



## The problem

An adjuster starts the day with 30-40 open claims. Each one has an SLA deadline, and a claim that misses it costs the company money and annoys the customer. The information is all there, but nothing tells them where to start. They end up scanning a flat list and doing the deadline maths in their head.

This app puts the claims closest to (or already past) their SLA at the top, shows how much of the workload is at risk, and lets the adjuster take ownership of a claim without leaving the page.

## Who it's for

A claims adjuster doing day-to-day manager. I picked insurance because I've built insurance UIs before, so I had a decent idea of how these users think: they care about "what's about to go wrong", not about browsing records.

## What it does

* Dashboard with three numbers (open, at risk of SLA, unassigned) and a status breakdown
* Claims list sorted by SLA due date by default, so the most overdue claims come first
* Search (claim ID or policyholder), status filter, severity filter, and sorting by SLA, amount or severity
* Detail drawer for a single claim with its fields and notes
* Two actions that change state: assign/unassign yourself, and change status
* Loading, empty and error states (details below)
* Table on desktop, stacked cards on phones

## Running it locally

You need Node 20.19+ (or 22.12+).

```bash
git clone https://github.com/YOUR-USERNAME/claims-manager.git
cd claims-manager
npm install
npm run dev
```

Then open http://localhost:5173.

Other scripts:

|Command|What it does|
|-|-|
|`npm run build`|Type-check and produce a production build in `dist/`|
|`npm run preview`|Serve the production build locally|
|`npm test`|Run the tests in watch mode|
|`npm run test:run`|Run the tests once|
|`npm run lint`|Run ESLint|

There is no backend. The "API" is an in-memory module with simulated latency, so data resets when you reload the page.

## Trying the error states

The header has a small "Demo controls" box. It exists so you don't have to break anything to see the failure paths:

* **Fail loading** makes the next fetch fail. Click **Reload claims** to see the skeleton and then the full-page error. Untick it and hit Retry to recover.
* **Fail updates** makes assign/status changes fail. You'll see the change appear instantly and then roll back with an error message.
* To see the "refresh failed but we still have data" banner: load normally, tick **Fail loading**, then assign a claim. The update succeeds, the refetch after it fails, and the banner appears above the table.

This panel is scaffolding for the demo. In a real product it would be removed or hidden outside dev mode.

## How it's put together

```
src/
  api/                  fake API (latency, failure flags) - the only place that knows data is mocked
  data/claims.json      35 sample claims
  components/           generic UI: Skeleton, EmptyState, ErrorState, DemoControls
  features/claims/
    ClaimsPage.tsx      fetches, derives the visible list, decides which state to show
    components/         table, rows, cards, filter bar, drawer, KPI cards, chart, badges
    hooks/              useClaims, useClaimFilters, useUpdateClaim
    utils/              sla.ts, stats.ts, selectClaims.ts, format.ts (plain functions)
    types.ts
  test/                 test setup and factories
```

The rule I tried to stick to: **rules live in `utils/`, state lives in `hooks/`, and components only render.** That's why the SLA logic and the filtering are plain functions with their own unit tests and no React in them.

### Data flow

```
fake API -> TanStack Query cache -> ClaimsPage
                                      |-- visible = selectClaims(data, filters from URL)
                                      |-- selected = data.find(id from URL)
                                      v
                     KpiCards / StatusChart / ClaimsTable / ClaimDrawer
```

There are three kinds of state and each has one home:

1. **Server data** (the claims) lives in the TanStack Query cache.
2. **Shareable UI state** (search text, filters, sort, the open claim) lives in the URL.
3. **Local UI state** (the drawer's feedback message and pending status choice) lives in `useState` inside the drawer.

`visible` and `selected` are derived on every render from the first two. They're never copied into state, so the table, the KPI cards, the chart and the drawer can't disagree with each other.

## Key decisions

**TanStack Query for the claims.** Loading, error, retry and cache come for free, and it makes the optimistic update straightforward. Using `useState` + `useEffect` for this would have meant reimplementing half of it badly. Tradeoff: it's a dependency, and it's more than this app strictly needs.

**Filters, sort and the open claim in the URL.** You can refresh, bookmark, or send someone a link to "escalated claims sorted by amount with CLM-1004 open". It also means the browser Back button closes the drawer. Search typing uses `replace` so it doesn't fill the history with one entry per keystroke. Tradeoff: every keystroke updates the URL; with real data I'd debounce it.

**No Redux or other global store.** Once server state is in Query and filter state is in the URL, there was nothing left that needed one.

**Optimistic updates with rollback.** Manager is high-volume, and waiting half a second after every click would feel broken. The mutation snapshots the cache, writes the change immediately, restores the snapshot on error, and refetches when it settles. Tradeoff: a second quick edit to the same claim can race. I didn't handle that (see below).

**Native `<dialog>` for the drawer.** It gives me focus trapping, Escape to close, a backdrop and focus restoration without a dependency. Tradeoff: I style and position it by hand, it doesn't animate, and it doesn't lock background scroll. For nested overlays or animation I'd switch to Radix Dialog.

**Status changes need a confirm click.** The status `<select>` originally saved on every change, and on Windows Chrome the arrow keys change a closed select's value. A keyboard user browsing options would have fired an update per keypress. Now you pick a status and press "Update status".

**Hand-built bar chart instead of a chart library.** It's one simple horizontal bar chart, and a library would have cost more in bundle size than it gave back. It has a text summary for screen readers. If I needed tooltips or time series I'd bring in Recharts.

**Table and cards as two layouts.** A real `<table>` is the right element for this data on desktop, but it doesn't work on a phone. Both layouts reuse the same badges and formatters, so only the layout is duplicated, not the logic. Tradeoff: two things to keep in step.

**Tailwind.** Fast to work in, and the design tokens stay consistent. Tradeoff: dynamic values (like the chart bar widths) have to use inline styles, since Tailwind can't generate classes from runtime numbers.

## States the screen can be in

|Situation|What you see|
|-|-|
|First load|Skeleton|
|Load failed, nothing cached|Full-page error with Retry|
|Refresh failed, data already on screen|Error banner above the dashboard, data stays|
|No claims at all|"No claims to manager", no filters|
|Filters match nothing|"No claims match your filters" plus Clear filters, filter bar stays|
|Update failed|Change rolls back, inline error message|

The rule behind the first three: if there's data, show it. A failed background refresh shouldn't wipe a working screen.

A bad `?claim=` value in the URL (an id that doesn't exist) is removed automatically.

## Testing

Vitest and React Testing Library. Run with `npm test`.

What's covered:

* **Unit tests** for the pure logic: SLA risk, KPI and status counts, and filtering/sorting (including a check that sorting doesn't mutate the cached array)
* **Hook test** for the optimistic update: the cache changes while the request is still pending, and rolls back when it fails
* **Page tests** for loading, error then retry, both empty states, and the confirm-before-update behaviour of the status control
* **axe-core checks** on the dashboard and on the dashboard with the drawer open

What isn't covered: there are no end-to-end tests, no visual tests, and axe's colour-contrast rule is switched off in the tests because jsdom has no layout engine. I checked contrast by hand in the browser instead.

I tried to query by role and accessible name rather than by class or test id, so the tests double as a check that things are labelled properly.

## Accessibility

* Semantic HTML first: a real `<table>` with `scope`, `aria-sort` and a caption, description lists for key/value data, labelled form controls
* The drawer is a native modal `<dialog>`: focus is trapped, Escape closes it, focus returns to the row you opened it from (or to the "Claims" heading if that row is gone)
* Nothing relies on colour alone: every badge has text
* Loading, errors and result counts are announced through `role="status"` / `role="alert"` regions
* Skip link, one consistent visible focus colour, and `prefers-reduced-motion` is respected on the skeleton
* Buttons that were just activated use `aria-disabled` instead of `disabled`, so keyboard focus isn't dropped

I tested with axe, Lighthouse, a keyboard-only walkthrough, and a short screen reader pass. That isn't a full audit.

## Assumptions and tradeoffs

* Client-side filtering and sorting is fine for a few dozen records. It wouldn't be for thousands.
* "At risk" means due within 24 hours. "Open" means anything not approved. Those numbers are my guess at a sensible default, not real business rules.
* Risk labels are computed when the component renders. They don't tick over by themselves as time passes.
* The current user is hardcoded as `"Me"`. There's no auth.
* Claim notes are plain strings, so the drawer shows an ordered list rather than a real timeline.
* Data is in memory and resets on reload.

## Known issues

* Two quick edits to the same claim can race each other. The fix is a `mutationKey` and only invalidating when no other mutation is in flight.
* Sorting changes `aria-sort` but nothing announces it aloud. A small live region in the table would fix that.
* The result count is announced on every keystroke while searching.
* Some text-only buttons (the claim ID links) are around 20px tall, which is under WCAG 2.2's 24px target size.
* Nothing catches an unexpected render error. There's no error boundary yet.

## What I'd do next

In rough priority order:

1. Error boundary around the page, and handle the race above
2. Debounce search, and announce sort changes
3. Move filtering, sorting and pagination to the server (`\["claims", filters]` as the query key), and virtualize the table
4. Real routes: `/claims` and `/claims/:id` instead of a query param, with the drawer lazy-loaded
5. Add-note action with timestamps and authorship
6. Playwright for the main flow, with `@axe-core/playwright` for contrast checks in a real browser
7. Remove the demo controls from production builds

If this grew a lot, I'd keep the feature-folder structure, give each feature its own route module, and move the generic components into a small shared design-system package.

## How I built it

Around X hours in total. I used Claude and Cursor for generating the mock data and for reviewing a few pieces, but I wrote and read through the code myself and I'm happy to walk through any of it.

