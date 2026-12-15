# Secure App Starter

Generate a React and Fastify app with Google sign-in, administrator approval, session management, and account audit trails. Explore the workspace and 33 shadcn/ui examples locally before connecting Google or MongoDB.

Choose an app name, three brand colors, an author, and a description. The generator creates an independent local repository with its own configuration and keys.

[Quick start](#quick-start) · [Installation guide](read.md) · [Project case study](portfolio/README.md)

![Dark component library with category tabs, search, and live Button, Input, and Textarea examples](portfolio/screenshots/starter-library.jpg)

<details>
<summary>More screenshots · Desktop, page search, mobile, and sign-in</summary>

### Desktop workspace

Pin the sidebar or collapse it and hover at the left edge to bring it back.

![Local dashboard with the sidebar open, component categories, and account security links](portfolio/screenshots/starter-home.jpg)

### Page search

Press **⌘ K** on macOS or **Ctrl K** on Windows and Linux to filter results and preview a page before opening it.

![Search results with the component library selected and its page preview on the right](portfolio/screenshots/starter-search.jpg)

### Mobile workspace

<img src="portfolio/screenshots/starter-mobile.jpg" alt="Light mobile dashboard with a navigation button, scrollable category cards, and stacked workspace actions" width="300">

### First run

The local sign-in screen offers a dashboard preview while Google sign-in awaits configuration. The preview contains no private account data.

![First-run sign-in page with Google setup guidance, Preview dashboard, and Request access](portfolio/screenshots/starter-login.jpg)

</details>

## Quick start

Requirements: Node.js **26.14.0 or newer within 26.x**, pnpm **10.25.x or compatible 10.x**, and Git. The repository and generated apps include `.nvmrc`; with nvm, run `nvm install` and `nvm use` to select the pinned Node.js version.

```sh
git clone https://github.com/MariferA/secure-app-starter.git
cd secure-app-starter
npm install --global pnpm@10.25.0
pnpm install --frozen-lockfile
pnpm create:app
```

Node.js 26 does not bundle Corepack, so install pnpm directly as shown above. The repository's `packageManager` field pins the pnpm version.

The wizard asks for these settings before it creates the app:

| Setting         | Example or default                               | Where it is used                                                                            |
| --------------- | ------------------------------------------------ | ------------------------------------------------------------------------------------------- |
| App title       | `Route Planner`                                  | App branding and browser title; also creates the `route-planner` folder and app identifiers |
| Primary color   | `#2383e2`                                        | Main buttons and primary accents                                                            |
| Secondary color | `#252525`                                        | Supporting controls and the app icon                                                        |
| Tertiary color  | `#e9e9e7`                                        | Hover accents, highlights, and supporting UI                                                |
| Author name     | `Your Name`, or leave blank                      | App configuration, package metadata, and HTML author metadata                               |
| App description | `A personal workspace built for your next idea.` | Login description, app configuration, package descriptions, and HTML description metadata   |

Press Enter to use a default. Enter colors as `#RGB` or `#RRGGBB`; quote them when supplying command flags. Supporting shades and readable text colors for both light and dark modes are calculated during generation. Choose Light, Dark, or System from the app's appearance button after startup.

For the example title `Route Planner`, start the generated app with Docker:

```sh
cd ../route-planner
pnpm docker:up
```

Or run it directly with Node.js:

```sh
cd ../route-planner
pnpm install --frozen-lockfile
pnpm dev
```

Choose one startup method. Generation creates the app and its local keys; it does not install the app's dependencies, start services, or open a browser. Open the frontend URL printed by the generator. `/` opens the local preview with the sidebar expanded on loopback hosts, `/login` shows login, and `/components` opens the component library immediately. Google and MongoDB configuration is needed for signing in to the protected dashboard.

## Generated application

- React, TypeScript, Vite, Tailwind CSS v4, and shadcn/ui.
- A dashboard component library with 33 reusable components, category tabs, search, live previews, and copyable usage code.
- Light, dark, and system appearance; accessible loading spinners, skeleton placeholders, and toast notifications.
- TanStack Query for server state and Zustand for UI state.
- Fastify and MongoDB, with Google OAuth using state and PKCE.
- HttpOnly cookie sessions, inactivity expiry, and session revocation.
- Administrator-approved registrations and account-scoped audit records.
- Login, registration, 404, protected workspace, security, and approval screens.
- Unique local RSA/encryption keys, separate Git history, app-specific ports, and Docker configuration.

The login, component preview (`/components`), and 404 screens can run locally before Google and MongoDB are configured. Signing in requires the generated app's own Google OAuth credentials, database connection, and administrator configuration. See the generated app's README for the database setup and security boundaries.

## Run the component preview in Docker

From the starter repository, generate a local preview once:

```sh
mkdir -p .preview
pnpm create:app "Component Studio" --directory .preview --yes
cd .preview/component-studio
pnpm docker:up
```

Docker builds the Node.js API and the nginx frontend, then waits for both health checks. Open the frontend URL printed during generation and visit `/components`. The default URLs are `http://localhost:5180/components` and `http://localhost:8084/health`; generation selects available ports if these are occupied. Run `pnpm docker:ps` for status and `pnpm docker:down` to stop the preview. On later runs, enter the existing preview directory and run `pnpm docker:up` again.

The preview is an independent generated app in the ignored `.preview/` directory. Source improvements belong in `template/` so future apps receive them. Google sign-in and persisted account features require the app's own credentials; the component previews work immediately.

## Use your own colors and metadata

From the cloned starter directory:

```sh
pnpm create:app "Route Planner" \
  --primary "#2383e2" \
  --secondary "#252525" \
  --tertiary "#e9e9e7" \
  --author "Your Name" \
  --description "Plan your next route in one place." \
  --yes
```

The app is created beside the starter directory by default. `--directory` selects an existing parent directory. Existing projects are never overwritten. The generator creates a local Git repository; it does not create a GitHub repository or deploy the app.

Generated settings are stored in `app.config.json`. Theme colors live in `apps/web/src/theme.css`, with Tailwind/shadcn mappings in `index.css`. Author and description also populate package and HTML metadata. The description appears on the login screen.

For later changes, follow [Edit colors and app metadata](read.md#7-edit-colors-and-app-metadata). Editing `app.config.json` alone does not regenerate the theme, favicon, package metadata, or HTML metadata. Every generated app includes its own README with the same customization guidance.

## Repository structure

```text
secure-app-starter/
├── create-app.mjs       # Generator and project creation
├── settings.mjs         # Interactive prompts and CLI options
├── themes.mjs           # Hex-color validation and theme generation
├── template/
│   ├── apps/api/        # Fastify authentication, access, and audit API
│   ├── apps/web/        # React UI and shadcn components
│   ├── scripts/         # Required setup, build, Docker, and test helpers
│   └── ...              # App configuration, lockfile, and tooling
├── tests/               # Generator regression tests
├── README.md            # Project overview
└── read.md              # Complete installation and usage guide
```

**Keep `template/scripts/` committed.** Generated applications also need their `scripts/` directory committed. These contain source code; the private `.env` and `.secrets/` files they create are ignored by Git.

## Development checks

```sh
pnpm test
pnpm lint
pnpm format:check
```

Installing from the starter root also installs the template workspace dependencies so your editor can resolve its React, Tailwind, and API imports. The generator excludes those installed dependencies from new apps.

Inside a generated application, run `pnpm check` for lint, formatting, tests, and builds. Google/MongoDB integration requires your own configured services; regression tests use synthetic accounts and a transactional database double.

See **[read.md](read.md)** for setup, command options, troubleshooting, and what belongs in a public repository.
