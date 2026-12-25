import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'

const appDirectory = fileURLToPath(new URL('../anzhi_log_app/', import.meta.url))
const npmCommand = process.platform === 'win32' ? 'npm.cmd' : 'npm'
const environment = { ...process.env }

// npm run sets this to the repository root; the nested app needs npm to
// discover its own package.json and package-lock.json instead.
delete environment.npm_config_local_prefix

for (const args of [
  ['ci', '--ignore-scripts', '--no-audit', '--no-fund'],
  ['run', 'build'],
]) {
  const result = spawnSync(npmCommand, args, {
    cwd: appDirectory,
    env: environment,
    stdio: 'inherit',
    shell: process.platform === 'win32',
  })

  if (result.error) throw result.error
  if (result.status !== 0) process.exit(result.status ?? 1)
}
