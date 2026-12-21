# Operations

Everything needed to run this project without help: one page per action, each
with its prerequisites, the exact command, what a good run prints, and the
errors met most often.

| Action                                          | Command             | Page                                                   |
| ----------------------------------------------- | ------------------- | ------------------------------------------------------ |
| Deploy                                          | `pnpm ship`         | [deploying.md](deploying.md)                           |
| Update the dependencies                         | `pnpm deps:upgrade` | [updating-dependencies.md](updating-dependencies.md)   |
| Understand the hosting                          | —                   | [hosting.md](hosting.md)                               |
| Set or renew the secrets                        | `pnpm secrets:sync` | [secrets.md](secrets.md)                               |
| Roll back, restore the database, deploy by hand | `pnpm cloudflare`   | [hosting.md](hosting.md), [deploying.md](deploying.md) |
| A step broke                                    | —                   | [troubleshooting.md](troubleshooting.md)               |

## Scripts

Every operation is one command; `--help` on any of them but `deps:upgrade`
(a chain of pnpm commands, which runs anyway) says what it does,
what it needs and how it exits. Exit codes: `0` done, `1` a step failed or
the state was refused (the message says which), `2` a bad option; `ci:watch --no-wait` exits `3` on a run still going.

| Command                                | What it is for, and when                                                                                              | Writes                       |
| -------------------------------------- | --------------------------------------------------------------------------------------------------------------------- | ---------------------------- |
| `pnpm ship`                            | Push `main` and follow the CI run that deploys it; to deploy                                                          | pushes `main`                |
| `pnpm ci:watch [<sha>]`                | The CI run of a commit, job by job, and the failing log when it is red; after a push, or to read a failure            | nothing                      |
| `pnpm secrets:sync`                    | The CI's Cloudflare secrets, from Bitwarden; for a new repository or a renewed token                                  | GitHub repository secrets    |
| `pnpm worker:secret <NAME> "<entry>"`  | A secret the Worker reads, from its Bitwarden entry; after adding or renewing one                                     | the Worker's secret          |
| `pnpm cloudflare <wrangler arguments>` | Wrangler against the account with the token from Bitwarden; to roll back, restore the database, or `--deploy` by hand | what Wrangler does           |
| `pnpm deps:upgrade`                    | Every dependency, pnpm and Biome's config to their latest; when updating them                                         | `package.json`, the lockfile |

## Where things live

| What                  | Where                                                                                             |
| --------------------- | ------------------------------------------------------------------------------------------------- |
| The app               | https://analytics.adrienlcp.com — Cloudflare Worker `analytics`, deployed by CI                   |
| Its configuration     | `apps/api/wrangler.jsonc`: assets, D1 database, Cron Trigger, custom domain                       |
| Repository            | `AdrienLcp/analytics` on GitHub; a push to `main` runs `.github/workflows/ci.yml`                 |
| Secrets               | The personal Bitwarden account, read at run time; never a file in this repository, never a `.env` |
| Hosting identifiers   | `scripts/operations/hosting.ts`                                                                   |
| Bitwarden entry names | `scripts/operations/secret-entries.ts`                                                            |

## Tools on the machine

- Node 26 and pnpm through corepack (`corepack enable`), as `package.json` pins them.
- The Bitwarden CLI, `bw` — set up once, see [secrets.md](secrets.md).
- The GitHub CLI, `gh`, logged in (`gh auth status`) — `pnpm ship` uses it to
  follow the CI run. Without it, `pnpm ship` still pushes and prints the
  Actions page to watch.
