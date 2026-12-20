# AWS Student Builder Club at Nusa Putra University

The club website and member portal run on Cloudflare Pages. Students can explore workshops, meet the committee, and register for a Builder Kit after receiving an invitation.

[Club website](https://aws-student-builder-club-nup.pages.dev/) · [Meet the team](https://aws-student-builder-club-nup.pages.dev/team) · [Sign in](https://aws-student-builder-club-nup.pages.dev/login) · [Builder Kit](https://aws-student-builder-club-nup.pages.dev/kit)

## How the platform works

| Area | Implementation |
| --- | --- |
| Public website | Next.js, React and TypeScript pages in English and Bahasa Indonesia, with a team directory with division filters and searchable learning resources |
| University sign-in | An eight-digit email code for `@nusaputra.ac.id` accounts and a session cookie issued by the Worker |
| Dashboards | Member cards, registration review, committee permissions, tasks, finance, approvals and kit distribution |
| Builder Kit | Invitation checks, registration number verification, contact details, address, size selection and a submission receipt |
| Storage and email | Cloudflare D1 for club data, a private Google Sheets importer and a separate Google Apps Script mail service |

## Development

Use Node.js 24 and npm. Install the locked dependencies and start the frontend.

```sh
npm ci
npm run dev
```

Open [localhost:3000](http://localhost:3000). The development server previews the frontend. Sign-in and dashboard requests need the Pages Worker, its D1 binding and the mail service.

Run these checks from the repository root before publishing a change.

```sh
npm run lint
npm run build
npm test
```

The build exports the site and assembles the Cloudflare upload in `dist/`. The tests use the built Worker, an in-memory SQLite database and simulated email responses. They cover registration imports, permissions, approval decisions, kit submissions and notification retries.

## Source guide

- [Application routes](src/app) include the public pages, sign-in, kit form and three dashboards.
- [Dashboard components](src/components/dashboard) implement the member and officer tools.
- [Worker source](worker) handles API requests, sessions, access checks, imports, notifications and kit registrations.
- [D1 migrations](drizzle) define the database schema. Member records stay in the private database.
- [Build script](scripts/build-pages.mjs) packages the public export and protected dashboard pages.
- [Regression tests](scripts/check.mjs) exercise the packaged release.

See [Deployment and registration sync](DEPLOYMENT.md) for Cloudflare bindings, Google integrations, release steps and health checks. The live Pages project uses direct uploads. A GitHub push alone does not deploy a release.

## Contact

[AWS Student Builder Club, Nusa Putra University](mailto:awsbuildersclub.nusaputra@gmail.com)
