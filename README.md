# Starship Trio

Starship Trio is a responsive Next.js catalog for browsing Star Wars starships, saving favorites, and keeping personal notes on saved ships. The app uses the App Router, fetches catalog data from SWAPI, and stores favorites in the browser so the shortlist survives page refreshes on the same device.

## Features

- Browse the starship catalog at `/starships`.
- Search the SWAPI starship dataset with URL-driven query state.
- Move through paginated catalog results.
- Save and remove favorites from any starship card.
- Add freeform notes to favorited starships.
- Filter and paginate favorites separately from the main catalog.
- Use the app comfortably on desktop and mobile layouts.
- Run component and context tests with Jest and Testing Library.

## Tech Stack

- Next.js 16 with the App Router
- React 19
- TypeScript 5
- Tailwind CSS 4
- Axios for HTTP requests
- Jest 30 and Testing Library for tests

## Routes

- `/` redirects to `/starships`
- `/starships` shows the main catalog, search, and pagination
- `/favorites` shows saved starships, local notes, and favorites-only search

## How It Works

The main state lives in `src/contexts/staship/context/provider.tsx`.

- Catalog data is fetched from `https://swapi.dev/api/starships/`.
- The `/starships` page syncs the current page and search term with the URL query string.
- Favorites are stored in `localStorage` under browser-only keys, so there is no backend persistence.
- Notes are attached to favorite items only and are saved alongside the favorite entry.
- Favorites search and pagination are computed client-side from the saved list.

## Context Manager

The app uses a React context-based state manager centered on `StarshipProvider` and the `useStarshipContext` hook.

### Files

- `src/contexts/staship/context/context.tsx` creates the shared context object.
- `src/contexts/staship/context/provider.tsx` owns fetching, persistence, derived state, and action handlers.
- `src/contexts/staship/context/consumer.tsx` exposes the `useStarshipContext` hook and guards against usage outside the provider.
- `src/contexts/staship/types.ts` defines the full `StarshipContextValue` contract.

### Managed State

The provider keeps track of:

- catalog loading and error state
- fetched starship results and total count
- current catalog page and search term
- SWAPI next and previous page URLs
- saved favorites and a lookup map for quick favorite checks
- favorite search term, filtered favorites, visible favorites, and favorite pagination

### Main Actions

Components can access these behaviors through `useStarshipContext`:

- fetch catalog pages and move forward or backward through results
- search or clear the main starship catalog
- add favorites, remove favorites, and check whether a starship is already saved
- update notes for saved favorites
- search, clear, and paginate the favorites view independently of the main catalog

### Lifecycle Behavior

- The provider initializes favorites from `localStorage` on first mount.
- When the active route is `/starships`, it reads `page` and `search` from the URL and fetches the matching SWAPI results.
- Derived values such as filtered favorites, visible favorites, and page bounds are memoized from the base state.
- Favorites and notes are written back to `localStorage` whenever the saved list changes.

## Prerequisites

- Bun 1.1 or newer
- Node.js 20 or newer
- Docker Engine with the Docker Compose plugin (for the containerized workflow)

The repository includes `bun.lock`, so the examples below use Bun. If you prefer npm, the equivalent npm commands will also work.

## Getting Started

1. Install dependencies:

```bash
bun install
```

2. Start the development server:

```bash
bun run dev
```

3. Open `http://localhost:3000` in your browser.

No environment variables are required for local development.

## Docker

Run the development stack with Docker Compose:

```bash
docker compose up --build
```

This starts the Next.js app and the bundled Traefik proxy defined in `compose.yml`.

- App directly: `http://localhost:3000`
- App through Traefik with local TLS: `https://starship.localhost`
- Traefik dashboard: `https://dashboard.starship.localhost`

Stop the stack with:

```bash
docker compose down
```

If you want to use the Compose file watch rules under the `develop` section, run:

```bash
docker compose watch
```

For the production-oriented stack, use:

```bash
docker compose -f compose.prod.yml up --build -d
```

The production compose file is configured for the `trio-starship.com` host and Let's Encrypt, so it is intended for a deployed environment with that domain pointing at the server.

## Available Scripts

```bash
bun run dev         # Start the Next.js development server
bun run build       # Create a production build
bun run start       # Start the production server
bun run lint        # Run ESLint
bun run test        # Run the Jest test suite once
bun run test:watch  # Run Jest in watch mode
```

## Testing

Run the full test suite:

```bash
bun run test
```

Run a single test file:

```bash
bunx jest --runTestsByPath 'src/app/(catalog)/_components/starship-card.test.tsx'
```

The test setup uses `next/jest`, `jsdom`, and Testing Library helpers from `jest.setup.ts`.

## Project Structure

```text
src/
	app/
		layout.tsx                  # Root layout and provider wiring
		globals.css                 # Global styles and Tailwind import
		(catalog)/                  # Route group for catalog-facing pages
			page.tsx                  # Redirects / to /starships
			favorites/page.tsx        # Favorites route
			starships/page.tsx        # Catalog route
			_components/              # Route-specific UI pieces
	components/                   # Shared UI primitives
	contexts/staship/             # Starship state, provider, and hooks
	theme/                        # Theme tokens and shared CSS variables
	types/                        # Shared TypeScript types
```

## UI Notes

- The main catalog and favorites views share a common shell in `starship-shared-layout.tsx`.
- Search input is debounced before navigation or filter updates.
- The mobile experience uses a fixed bottom navigation bar.
- Starship cards generate artwork backgrounds locally instead of depending on remote images.

## Limitations

- The catalog depends on SWAPI being reachable from the browser.
- Favorites and notes are stored per browser, not per account.
- There is no server-side cache or persistence layer in the current implementation.

## Development Notes

- Tests are colocated with the components and context they cover.
- The project uses the `@/` path alias configured through TypeScript and Jest.
- App Router pages live under `src/app`, with the catalog pages grouped under `src/app/(catalog)`.

## Production Build

Create and serve a production build locally:

```bash
bun run build
bun run start
```
