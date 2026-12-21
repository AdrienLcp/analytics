import { readSecret } from './bitwarden.ts'
import { HOSTING } from './hosting.ts'
import { SECRET_ENTRIES } from './secret-entries.ts'
import { exitWithError, printStep, readCommand, runCommand } from './shell.ts'

const SCOPE = 'cloudflare'

const USAGE = `pnpm cloudflare — runs Wrangler against the Cloudflare account by hand, the
token read from Bitwarden for this run only: never printed, never left in the
terminal. For what CI cannot do: roll back, restore or recreate the database,
deploy when CI is down.

Usage: pnpm cloudflare [--dry-run] <wrangler arguments>
       pnpm cloudflare [--dry-run] --deploy

  <wrangler arguments>  passed to the API's wrangler (apps/api), e.g.
                          rollback
                          d1 time-travel restore analytics --timestamp=<ISO time>
                          d1 create analytics
  --deploy              deploy by hand: refuses unless main is checked out,
                        clean and equal to origin/main, then installs the
                        locked dependencies and runs \`pnpm run deploy\`
  --dry-run             print what would run, read no secret; with --deploy, still fetch origin and check main
  -h, --help            this help

Needs the Bitwarden entry "${SECRET_ENTRIES.cloudflareToken}" (docs/operations/secrets.md).
Exits 0 when Wrangler succeeds, 1 when a check refuses, the token cannot be
read or Wrangler fails, 2 on a bad option. docs/operations/hosting.md`

const OWN_FLAGS = new Set(['--deploy', '--dry-run', '--help', '-h'])

/** Our flags come first; everything from the first other argument is Wrangler's. */
const splitArguments = (argv: string[]) => {
  const firstForeign = argv.findIndex((argument) => !OWN_FLAGS.has(argument))
  const cut = firstForeign === -1 ? argv.length : firstForeign

  return { flags: new Set(argv.slice(0, cut)), wranglerArgs: argv.slice(cut) }
}

/** The command goes through the platform shell: quote what it would split or expand. */
const quote = (argument: string) =>
  /^[\w@%+=:,./-]+$/.test(argument)
    ? argument
    : `"${argument.replaceAll('"', '\\"')}"`

const { flags, wranglerArgs } = splitArguments(process.argv.slice(2))

if (flags.has('--help') || flags.has('-h')) {
  process.stdout.write(`${USAGE}\n`)
  process.exit(0)
}

const deploy = flags.has('--deploy')
if (deploy === wranglerArgs.length > 0) {
  process.stderr.write(
    `${SCOPE}: give either --deploy or Wrangler arguments\n${USAGE}\n`
  )
  process.exit(2)
}

const read = (command: string) => readCommand(command).stdout

/** `pnpm run deploy` ships whatever the folder holds: only the exact head of origin/main may go. */
const refuseUnlessCleanMain = () => {
  if (read('git branch --show-current') !== 'main') {
    exitWithError(SCOPE, 'deploy by hand only from main: switch to main first')
  }
  if (read('git status --porcelain')) {
    exitWithError(SCOPE, 'the working tree has uncommitted changes')
  }
  if (!runCommand('git fetch --quiet origin main')) {
    exitWithError(SCOPE, 'could not reach origin')
  }
  if (read('git rev-parse HEAD') !== read('git rev-parse origin/main')) {
    exitWithError(
      SCOPE,
      'HEAD is not origin/main: pull or push first, so what ships is what main holds'
    )
  }
}

if (deploy) refuseUnlessCleanMain()

const commands = deploy
  ? ['pnpm install --frozen-lockfile', 'pnpm run deploy']
  : [
      `pnpm --filter @analytics/api exec wrangler ${wranglerArgs.map(quote).join(' ')}`
    ]

if (flags.has('--dry-run')) {
  for (const command of commands) printStep(SCOPE, `would run: ${command}`)
  printStep(
    SCOPE,
    `dry run: "${SECRET_ENTRIES.cloudflareToken}" not read, nothing run`
  )
  process.exit(0)
}

const token = readSecret(SECRET_ENTRIES.cloudflareToken)

const env = {
  ...process.env,
  CLOUDFLARE_ACCOUNT_ID: HOSTING.cloudflareAccountId,
  CLOUDFLARE_API_TOKEN:
    token.status === 'success' ? token.data : exitWithError(SCOPE, token.error)
}

for (const command of commands) {
  printStep(SCOPE, command)
  if (!runCommand(command, { env })) {
    exitWithError(
      SCOPE,
      `failed: ${command} — see docs/operations/hosting.md, Common errors`
    )
  }
}

printStep(SCOPE, 'done')
