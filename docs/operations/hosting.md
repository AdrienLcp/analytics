# Hosting

One Cloudflare Worker serves everything: the dashboard and `tracker.js` as
static assets, and `/api/*` through its code, over one D1 database. All of it
is declared in `apps/api/cloudflare.config.ts`; there is no staging, every push to
`main` that passes CI goes live.

| Piece              | Provider                                | Identifier                                                                                      |
| ------------------ | --------------------------------------- | ----------------------------------------------------------------------------------------------- |
| The Worker         | Cloudflare Workers, account `431a5290…` | `analytics` (`name`)                                                                            |
| Dashboard, tracker | Static assets of the Worker             | `apps/api/public` (`assets`), built by `pnpm build`; single-page fallback, `/api/*` to the code |
| The data           | Cloudflare D1                           | database `analytics`, id `b2670059-e5c6-4685-8003-d484cbb38cef`, binding `DB`                   |
| Retention          | Cron Trigger                            | `17 3 * * *`, every day at 03:17 UTC: deletes what is older than 25 months                      |
| Logs               | Workers Logs                            | `observability` on, invocation logs off: they would record IP addresses and user agents         |
| Its address        | Custom domain, zone `adrienlcp.com`     | `analytics.adrienlcp.com` (`domains`); no `workers.dev` host (`workersDev`)                     |

`scripts/operations/hosting.ts` holds the account, zone, repository and domain
for the scripts. The CI secrets that let GitHub deploy to Cloudflare are
covered in [secrets.md](secrets.md). The Worker reads no secret: its only
binding is the database.

## Create or recreate it

The Worker and its address: nothing to run apart from a deploy.
`cf deploy` creates the Worker if it is missing, with its Cron Trigger,
and creates the custom domain with its DNS record. After deleting the Worker
by mistake, re-run the last CI run (`gh run rerun <id>`) or deploy by hand
(below). The domain answers once its certificate is issued, a few minutes
after the first deploy.

The database is not created by a deploy: `cloudflare.config.ts` names it by id. If
it is gone, its page views are gone with it (see _Restore the database_
first). `pnpm cloudflare` reads the Cloudflare token from Bitwarden
([secrets.md](secrets.md)):

```powershell
pnpm cloudflare d1 create --name analytics
```

Expected: the new database id. Put it in `apps/api/cloudflare.config.ts` and
in the `deploy` and `dev` scripts of `apps/api/package.json`, commit, and `pnpm ship`: the deploy applies every migration
of `apps/api/migrations` to the empty database before deploying the Worker.

The binding types follow `cloudflare.config.ts` by themselves: `typecheck`
generates them in `apps/api/.cloudflare`, outside git.

## Restore the database

D1 Time Travel brings the database back to any minute of its recent past (7
days on the free plan), after a bad migration or a mistaken delete:

```powershell
pnpm cloudflare d1 time-travel restore b2670059-e5c6-4685-8003-d484cbb38cef --timestamp=<ISO 8601 time before the damage>
```

Everything written since that time is lost, page views included.

## Deploy by hand

The last resort, when CI cannot deploy. It ships whatever the folder holds,
so it refuses unless `main` is checked out, clean and equal to `origin/main`:

```powershell
pnpm cloudflare --deploy
```

It runs `pnpm install --frozen-lockfile`, then `pnpm run deploy`, which builds
everything, applies the pending migrations to the remote database and deploys
the Worker, with the Cloudflare token read from Bitwarden for that run only.
`pnpm cloudflare --dry-run --deploy` makes the checks and prints the commands.
Expected: the migrations applied, the Worker deployed, then `cloudflare: done`.

## Worker secrets

A value the Worker reads at run time is a Worker secret, set from its
Bitwarden entry ([secrets.md](secrets.md), _Add a secret_):

```powershell
pnpm worker:secret <NAME> "<entry>"
```

Expected: `worker:secret: <NAME> set from "<entry>"`. The value goes from Bitwarden to
cf, run in `apps/api`, without being printed; `--dry-run` checks both
entries and sets nothing.

## Common errors

| Message                                                 | Fix                                                                                                                                          |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `Authentication error [code: 10000]`                    | The Cloudflare token lacks a permission listed in [secrets.md](secrets.md), or expired: renew it.                                            |
| The migrations step fails before `cf deploy`            | The token lacks _Account · D1 · Edit_, or the database id in `cloudflare.config.ts` no longer exists: recreate it as above.                  |
| `No access to the specified resource`, after `Uploaded` | The code is up but the custom domain was refused: the token lacks _Zone · Workers Routes · Edit_ on `adrienlcp.com`.                         |
| A record for `analytics.adrienlcp.com` already exists   | Another record holds the name: dashboard → _adrienlcp.com → DNS → Records_, delete it, deploy again.                                         |
| The site answers `522` or a certificate error           | The certificate is not issued yet: wait ten minutes. Still failing: dashboard → _Workers & Pages → analytics → Settings → Domains & Routes_. |
