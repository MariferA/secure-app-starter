# Secure App Starter

**Developer tooling / Full-stack development**

I built a CLI that generates a full-stack app with Google sign-in, access approvals, and a workspace developers can explore before connecting any services.

![Dark component library with a searchable sidebar, category tabs, and live button and text field examples.](screenshots/starter-library.jpg)

The generated app includes 33 shadcn/ui examples. Developers can try each component, open its Code tab, and copy the example.

## The task

I kept rebuilding the same sign-in flow, permissions, and navigation before I could start the first feature of a new app. I wanted to reuse that work while giving each project its own branding, credentials, and Git history.

## What I built

I built an interactive generator for React and TypeScript apps with a Fastify API and MongoDB. Administrators can review access requests, and users can revoke sessions and review account activity. I also built a responsive dashboard with a collapsible sidebar, keyboard search, and 33 interactive shadcn/ui examples.

## The approach

I separated the local preview from the protected dashboard so developers can try the interface without signing in or loading account data. The CLI creates fresh keys and configuration for each project, then uses three brand colors to generate light and dark themes.

## Technology

Node.js · React · TypeScript · Vite · Fastify · MongoDB · Tailwind CSS · shadcn/ui · Docker

## Explore the generated app

[Desktop dashboard](screenshots/starter-home.jpg) · [Search and page preview](screenshots/starter-search.jpg) · [Mobile dashboard](screenshots/starter-mobile.jpg) · [First-run sign-in](screenshots/starter-login.jpg)

[View repository](https://github.com/MariferA/secure-app-starter)
