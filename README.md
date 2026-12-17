# Task Manager — Frontend (React SPA)

A standalone single-page application for the Task Manager. It talks to the Laravel API
(`D:\Apex\Task`, documented in that project's README) **only through REST calls**, and
authenticates with **Laravel Sanctum session cookies**.

## Tech stack

React 19 · TypeScript · Vite · React Router · TanStack Query · Axios · React Hook Form · Zod ·
Tailwind CSS v4 · Lucide icons · Sonner (toasts) · Vitest + Testing Library

## Requirements

- Node.js **20.19+** (developed on Node 24) and npm
- The Laravel API running and reachable (default `http://localhost:8000`)

## Setup

```bash
npm install
cp .env.example .env
```

### Environment configuration

| Variable        | Default                 | Description                                                    |
| --------------- | ----------------------- | -------------------------------------------------------------- |
| `VITE_API_URL`  | `http://localhost:8000` | Origin of the Laravel API, with no trailing slash and no `/api` |
| `VITE_APP_NAME` | `Task Manager`          | Name shown in the browser tab                                  |

The dev server always runs on **`http://localhost:5173`** (`strictPort`). That origin must be listed
in the API's `FRONTEND_URL` (CORS) and `SANCTUM_STATEFUL_DOMAINS`. Open the app at
`localhost`, not `127.0.0.1`, so the browser shares cookies with the API at `localhost:8000`.

## Commands

| Command             | What it does                                   |
| ------------------- | ---------------------------------------------- |
| `npm run dev`       | Start the dev server on http://localhost:5173  |
| `npm run build`     | Type-check (`tsc -b`) and build to `dist/`     |
| `npm run preview`   | Serve the production build locally             |
| `npm run typecheck` | TypeScript only                                |
| `npm run lint`      | oxlint                                         |
| `npm test`          | Run the Vitest suite once                      |

### Production build

```bash
VITE_API_URL=https://api.example.com npm run build
```

`dist/` is a static site. Any static host works (Nginx, S3 + CloudFront, Netlify and others), but
it must **fall back to `index.html`** for unknown paths so client-side routes work on refresh.
Example Nginx rule: `try_files $uri /index.html;`.

## Seeded login

```
Email:    test@example.com
Password: password
```

Other seeded accounts are `sara@example.com` and `omar@example.com`, both with password
`password`. Log in as one of them to see the assignee experience.

---

## Authentication flow

1. On load, `AuthProvider` calls `GET /api/v1/user`. A 401 means "guest" and the user is set to `null`.
   The user is kept as **server state in TanStack Query**. Nothing is written to
   `localStorage`, and the session lives in an HttpOnly cookie.
2. Login and register first call `GET /sanctum/csrf-cookie`, then `POST /login` (or `/register`).
   The returned user is written into the query cache, and the app redirects to the dashboard,
   or back to the page the user originally requested.
3. Logout (`AuthProvider.logout()`) calls `POST /logout`, **clears the whole query cache** so no
   data from the previous user remains, and always redirects to a clean `/login`. The next login
   opens the dashboard, not the page the previous user was on.
4. If any request returns **401** (for example, an expired session), the Axios interceptor
   clears the user and the route guard sends the visitor to `/login`.

## Axios configuration (`src/lib/axios.ts`)

There is one shared instance. Components never import Axios directly. They go through the
API modules in `src/api`.

- `baseURL = ${VITE_API_URL}/api/v1`
- `withCredentials: true` sends the session cookie cross-origin.
- `withXSRFToken: true` sends `X-XSRF-TOKEN` from the `XSRF-TOKEN` cookie. This is needed
  because the API is on a different port, which makes it a different origin.
- Before every non-GET request, the CSRF cookie is initialized if it is missing.
- On **419** (CSRF expired), the client refreshes the cookie and replays the request once.
- All errors are normalized into an `ApiError` with `status`, `message` and `errors`:
  - **401**: clears the auth state, then redirects to login.
  - **403 / 404**: pages render "Access denied" or "Not found" states (`QueryError`).
    A failed mutation shows a toast.
  - **422**: `applyServerErrors()` maps Laravel errors onto React Hook Form fields,
    including nested keys such as `tags.0`.
  - **5xx / network**: a single global toast. Server internals are never shown.

API modules: `authApi`, `dashboardApi`, `projectApi`, `taskApi`, `tagApi`, `userApi`.

## Server state (TanStack Query)

Hooks live in `src/features/*/hooks.ts`. Query keys are hierarchical (`src/lib/queryKeys.ts`), so
mutations invalidate whole branches:

- Creating, updating or deleting a project refreshes the project lists and details and the dashboard.
- Any task mutation, including inline status changes, refreshes project task lists and counts,
  task details, My Tasks, the dashboard and tag usage counts.
- Tag mutations refresh the tag lists and pickers, plus the task listings that show tag names.

Paginated lists use `keepPreviousData` to avoid layout flashes. List state (page, search, filters)
is stored in the URL query string, so it survives a refresh and works with the back button.

## Forms

Forms use React Hook Form with a Zod schema (`src/schemas`). The client rules mirror the Laravel
rules, but **the server remains the source of truth**:

- Errors render under each field (`FormField`), and the field gets `aria-invalid`.
- Backend 422 errors are mapped onto the same fields. Values stay in the form, so old input is preserved.
- Submit buttons show a spinner and are disabled while submitting, which prevents duplicate submissions.
- After a failed login the email is kept and the password field is cleared.
- Success toasts use the API's `message` (for example, "Project created successfully.").

## Routing (`src/routes`)

| Path                                         | Page                         | Access           |
| -------------------------------------------- | ---------------------------- | ---------------- |
| `/login`, `/register`                        | Login / Registration         | guests only      |
| `/dashboard`                                 | Dashboard statistics         | authenticated    |
| `/projects`                                  | Projects listing             | authenticated    |
| `/projects/new`                              | Create project               | authenticated    |
| `/projects/:projectId`                       | Project details + tasks      | owner            |
| `/projects/:projectId/edit`                  | Edit project                 | owner            |
| `/projects/:projectId/tasks/new`             | Create task                  | owner            |
| `/projects/:projectId/tasks/:taskId/edit`    | Edit task                    | owner            |
| `/my-tasks`                                  | Tasks assigned to me         | authenticated    |
| `/tags`, `/tags/new`, `/tags/:tagId/edit`    | Tags list / create / edit    | authenticated    |
| `/403`                                       | Unauthorized page            | everyone         |
| `*`                                          | 404 page                     | everyone         |

`ProtectedRoute` redirects guests to `/login`. When the session expired, or a guest opened a
protected link, it remembers the page and returns there after login. After an explicit logout it does not.
`GuestRoute` sends authenticated users to the dashboard. Pages are code-split with
`React.lazy`. If the API answers 403 or 404 for a resource (for example, an assignee opening
someone else's project), the page shows an "Access denied" or "Not found" state.

## Main features

- **Dashboard**: My Projects, Tasks Assigned to Me, and My Open Tasks (to do + in progress),
  served by a dedicated endpoint, plus a list of upcoming open tasks.
- **Projects**: paginated table with search, deadline, task progress and creation date.
  You can create, edit and delete projects (with a confirmation dialog).
- **Project details**: description, deadline and progress, and a task table with status tabs,
  priority filter, search and pagination. Status can be changed inline, and tasks can be
  edited or deleted.
- **Tasks**: create and edit with an assignee picker (all registered users), status, priority,
  due date and tag chips (multi-select).
- **My Tasks**: tasks assigned to you across projects, with project and owner, status and
  priority filters, title search and pagination. The status can be changed inline.
- **Tags**: paginated list with usage counts. You can create, edit and delete tags (with a
  confirmation dialog). Deleting a tag removes it from all tasks; the tasks themselves are kept.
- **Permissions in the UI**: actions are shown according to the task's `can` flags from the API.
  An assignee sees only the status control. The API enforces everything again.
- **Sidebar**: on desktop it collapses to an icon rail with hover tooltips. Toggle it with the
  edge button or **Ctrl/⌘ + B**; the choice is remembered in `localStorage` (a UI preference only).
  On mobile it opens as a drawer.
- **UI**: stat cards, tables, badges, modals, toasts, skeleton loaders, and empty and error states.

## Project structure

```
src/
  api/            REST modules (authApi, projectApi, taskApi, tagApi, dashboardApi, userApi)
  components/
    ui/           Button, Input, Select, Modal, ConfirmDialog, Pagination, Table, Badge, Skeleton…
    forms/        FormActions, FormAlert
    layouts/      AppLayout (sidebar), AuthLayout
    projects/     ProjectForm, ProjectProgress
    tasks/        TaskForm, TaskTable, TagPicker, StatusSelect, badges, filters
    tags/         TagForm
  features/       auth (context + hooks), dashboard, projects, tasks, tags, users — TanStack Query hooks
  hooks/          useListParams (URL state), useDebouncedValue, usePageTitle
  lib/            axios instance, ApiError, query client, query keys, cn()
  pages/          route components
  routes/         route table + guards
  schemas/        Zod schemas
  types/          API + model types
  utils/          date formatting helpers
```

## Tests

```bash
npm test
```

The suite has 26 tests:

- **Axios client**: Sanctum configuration, 422 normalization, the 401 handler, and 403 and 500
  messages (no server details are leaked).
- **Error mapping**: Laravel errors are applied to form fields, including nested keys.
- **Route guards**: guests are redirected to login, authenticated users are redirected away
  from login, and a loader shows while the session resolves.
- **Login form**: client validation, server credential error under the email field with the
  email preserved and the password cleared, button disabled while submitting, redirect on success.
- **Project form**: required-field and past-deadline validation, backend errors under fields
  with input preserved.
- **Task table**: owners see edit and delete; assignees see only the status control; read-only otherwise.
- **Cache invalidation**: project and task-status mutations invalidate the right queries.
- **Sidebar and logout**: collapse and expand, persistence, Ctrl+B, and logout redirecting to `/login`
  without "return to page" state.

Authorization itself is tested at the API level, in the Laravel feature tests.
