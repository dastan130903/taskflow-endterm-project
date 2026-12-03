# Taskflow End-Term · React + Redux Toolkit + Firebase + PWA

**Project:** Taskflow: Project Assignment & Workflow Management

An end-term extension of the student's earlier Taskflow React application. **The main workflow** connects tasks to projects through an assignments operation. The application preserves the previous authentication, routing, task CRUD, search, dashboard, and PWA work and adds a secondary entity with full CRUD and an assignment feature.

## Setup

1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local` and enter Firebase web app settings.
4. In Firebase Console, enable **Authentication → Email/Password** (and Google if needed), register `localhost` and your Vercel domain as authorized domains, create a Firestore database, and **merge** the security rule in `firestore.rules` into your project's rules. This demo uses `users/{uid}/personalization/favorites` and protects records by Firebase UID.
5. Run `npm run dev`. Open the URL shown by Vite.
6. Run `npm run build`, then `npm run preview` to test the production PWA locally. The Service Worker only registers in production mode.
7. Run `npm test` for source Fake API tests.

### Deploy (mandatory)

Deploy the repository to Vercel. Set the same `VITE_FIREBASE_*` environment variables in the Vercel project settings. Vercel builds using `npm run build` and serves `dist`; `vercel.json` supports SPA route fallbacks. Enable your Vercel domain in Firebase Authentication authorized domains. Check the URL with a fresh browser session. **A URL to localhost is not an acceptable submission.**

> Firebase values are required for working login/signup. Without them, the public task/project demo still works, but authentication and account-specific favorites do not. This repository does **not** contain the student's credentials or hosted service configuration.

## Main pages

| Route | Feature |
| --- | --- |
| `/` | Home |
| `/about` | Project information |
| `/items` | API-level task search, filters, sorting, configurable pagination |
| `/items/:id` | Separate detail API; edit, complete, delete, favorites |
| `/projects` | Secondary entity: project CRUD |
| `/assignments` | Business operation: connect task and project |
| `/dashboard` | Four statistics and three breakdowns, category filter |
| `/signup`, `/login` | Firebase Authentication |
| `/profile` | Protected route, Firebase account information and account-specific favorites |
| `/offline` | React offline information route |
| `public/offline.html` | Dedicated offline fallback from Service Worker |
| `*` | Custom 404 |

## Architecture

- **Routes**: `src/App.jsx` uses nested React Router routes, a shared layout, dynamic task details, and `React.lazy` with `Suspense` for more than 3 pages.
- **UI**: `src/pages`, `src/components`, `src/styles`. No UI component directly accesses localStorage.
- **Services**: `src/services/service.js` simulates three API resources with asynchronous Promises and persistence in browser storage; `tasks.js` adds cache invalidation; `personalization.js` uses Firestore for per-user favorites.
- **Redux**: `src/store/store.js` configures the store. `tasksSlice` handles list/data operations and analytics, `detailsSlice` handles task detail requests and request identity, `preferencesSlice` handles dashboard preferences. `createAsyncThunk`, `extraReducers`, and two memoized selectors are used.
- **Custom hooks**: `useDebounce` for input delay, `useTaskQuery` for data/loading/error, `useProjects` for project CRUD and assignments, `useFavorites` for personalized activity, and `useOnlineStatus` for connectivity.
- **Authentication**: `AuthContext.jsx` uses Firebase Auth with persisted sessions, protected routes, login/signup/logout and Google sign-in.

## Simulated API schema / resources

The Fake API deliberately resembles separate endpoint operations but runs inside the browser, and therefore is **not a real shared backend**.

1. **`GET /tasks`** → `getItemsList(query)` in `src/services/service.js`: 120 seed records; server/API-level `q`, `status`, `priority`, `category`, `assignee`, `completed`, `project`, `sort`, `order`, `page`, `pageSize`; returns `{data, total, page, pageSize, totalPages}`. Each list record excludes the long description. Separate `getItem(id)` returns detailed task (10+ fields).
2. **`/projects`** → `getProjects`, `createProject`, `updateProject`, `deleteProject`; project fields `id, name, description, owner, stage`. Removing a project also unassigns its tasks.
3. **`POST /assignments`** → `assignTask({taskId,projectId})`, checks both records exist, writes `projectId` to the task, returns changed record identifiers, persists after reload, and refreshes project counts. This is a true relation-changing business operation, not a favorite toggle.

Task fields: `id, name, description, status, priority, category, assignee, dueDate, estimate, completed, projectId`. All data is simulated for demonstration and does not contain real company information.

### Cache and stale response handling

`src/services/cache.js` deduplicates pending requests and caches API results for 30 seconds; mutations invalidate cached results. `tasksSlice` stores the latest request ID and ignores results of older list requests. `detailsSlice` uses request IDs and resets when navigating to another task. All task queries are executed in the Fake API before pagination, not by filtering a preloaded page.

### PWA / offline

`public/manifest.webmanifest` includes install settings and PNG icons. `src/main.jsx` registers `public/sw.js` after a production load. `npm run build` runs `scripts_postbuild.mjs` to precache Vite JavaScript/CSS bundles as well as the application shell. The Service Worker uses **network-first** caching with an offline fallback. `useOnlineStatus()` displays online/offline state. Previously loaded assets remain available without internet; Firebase authentication and Firestore writes still need connectivity. Test **production** install, offline navigation and reconnection on the deployed HTTPS URL in Chrome DevTools (Application → Service Workers, Network → Offline).

## Testing

- `npm test` → 3 automated Fake API tests: 100+ records & API pagination; search/filters/details; project CRUD, cross-resource assignment, persisted changes, task CRUD.
- `npm run build` → Vite build + post-build asset precache.
- Browser tests **to perform before submission**: Firebase signup rules and session persistence; Firestore per-user favorites isolation; direct navigation to `/items/:id`; URL-based search/filters; dashboard refresh; create/update/delete projects; assign task to project; PWA install, offline navigation, reconnection; console errors; responsive desktop/mobile checks.

## Important limitations & grading risks

- Data for tasks/projects is stored in **each browser's** localStorage, using an asynchronous Fake API. It persists across reloads in the same browser but does not synchronize across browsers/devices. This follows the allowance for an extended Fake API but is not equivalent to a deployed backend.
- Only Firebase-backed favorites are cross-device and per-user. Firestore security rules must be published before the feature can be considered secure.
- Firebase credentials, production deployment, and actual PWA installation cannot be verified from source alone.
- Register the project name and functionality in the shared project list before submission. A generic task manager may overlap with classmates; the cross-entity assignments workflow is a proposed differentiator, **not an originality guarantee**.

## Individual defense plan

1. Show public HTTPS URL and sign in.
2. Open `/items`: show search debounce, at least five filters, sort, URL parameters, page size and page navigation.
3. Open an item: show separate detail API, edit, complete, favorite and persistent personal profile.
4. Open `/projects`: create/edit/delete a project.
5. Open `/assignments`: attach a task to a project, refresh and check the change.
6. Open `/dashboard`: four KPIs and three breakdowns.
7. Show Redux slices, async thunks, memoized selectors, custom hooks and service/cache separation.
8. Show PWA Manifest, Service Worker, Cache Storage, install and offline reload.

**Submission:** deployed URL + GitHub URL with README. 6 points implementation + 4 points individual defense.
