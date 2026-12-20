# AWS Student Builder Club at Nusa Putra University

## Live environment

The production site is https://aws-student-builder-club-nup.pages.dev. Cloudflare Pages serves the public Next.js export and runs the Worker for the API and signed-in dashboards. The Worker reads and writes the account's D1 database directly. The production binding is named `DB` and points to `aws-nup-club`.

The Pages project uses direct uploads. A push to the original GitHub repository does not update production. Make changes in this source tree. Keep the D1 binding and encrypted production secrets in the Pages project settings.

- `MAILER_URL` points to the club’s deployed Google Apps Script web app for university sign-in codes and club notices.
- `CLUB_NOTICE_KEY` is the shared 64-character lowercase hexadecimal key for signing club notices. Configure it privately in both the Worker and the mail service.
- `PRESIDENT_EMAIL` is the lowercase official university email address for the president. Changing this value changes who can sign in as president.

The private Google Apps Script projects run separately from Cloudflare. Keep their credentials, spreadsheet exports, mailer URL, signing key and account settings outside Git.

## Registration sync

The club registration form writes to the private Registrations sheet. The bound AWS NUP Registration Sync script reads columns A through P, without the internal submission key. It does not change the form, edit the sheet, email members or upload documents. Drive retains the private KTM files. The dedicated D1 table `member_registrations` stores one record per unique registration number, university email and NIM. The payload is a JSON array in sheet order. Dates, project ideas and interests remain in the private database. The workspace only uses the fields needed for membership. Registration creates a pending record with no elevated access. Committee decisions continue to live in the club table and take precedence over source snapshots. No removal or edit to a Google row can delete a registration or revoke a decision in D1.

The spreadsheet owner can run `configureSync` to initialize the private uploader token in User Properties. Only the SHA-256 verifier printed in the execution log goes into `registration_sync.verifier` on row 1. The uploader may add new registrations and see counts. It cannot read records or change approvals. The protected intake endpoint is `/api/registrations/import`. The authenticated `/api/registrations/deliver` endpoint processes queued notices. The Worker creates the notification outbox when needed.

Run `recheckRegistrations` to reconcile every row and check the execution log for aggregate counts. Use one time-driven trigger for `syncRegistrations` every five minutes. Changed batches retry after a failure. An unchanged batch is rechecked once per day. The Members page shows the time of the latest data transfer when Refresh registrations is selected. It is not a heartbeat for unchanged batches. For manually entered registrations, review any reported conflicts in the sheet and dashboard. For the trigger schedule and execution history, open the Apps Script project bound to the private sheet.

## Update the existing site

With Node.js 24 and npm, run the following from the project root.

```sh
npm ci
npm run lint
npm run build
npm test
(cd dist && zip -r "../club-deploy-$(date +%Y%m%d-%H%M%S).zip" .)
```

In the Cloudflare dashboard, open Workers & Pages, select `aws-student-builder-club-nup`, choose Create deployment and select Production. Upload the ZIP with `_worker.js` and `_routes.json` at its root. Check the deployment status before testing the live site.

- Visit `/api/health`, `/api/health/kit` and `/api/health/email`. Confirm that all three report `ok`, the database is connected and the mail service reports branded notices enabled.
- Check `/`, `/team`, `/login` and `/kit`. Logged-out requests to `/admin`, `/committee` and `/member?view=dashboard` should redirect to `/login`.
- Older invitations using `/member` should lead to the kit flow. Use `/member?view=dashboard` for the member dashboard.

## Database setup

For a new database, apply `drizzle/0000_portal.sql`, `drizzle/0001_sheet.sql` and `drizzle/0002_kit.sql` in order. For an existing database, apply only missing migrations. Keep database exports and secret values out of the site ZIP and repository.
