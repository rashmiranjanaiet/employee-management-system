// Run from any directory. Use the project's wrapper and Vite, with no global npm tools.
import { execFileSync, spawn } from 'node:child_process'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { join } from 'node:path'
import { setTimeout as delay } from 'node:timers/promises'

process.chdir(join(import.meta.dirname, '..'))
const windows = process.platform === 'win32'
if (process.platform === 'darwin') {
  try {
    process.env.JAVA_HOME = execFileSync('/usr/libexec/java_home', ['-F', '-v', '21'], { encoding: 'utf8' }).trim()
  } catch {
    console.warn('Could not select Java 21 automatically. Trying the current Java installation.')
  }
}
const java = process.env.JAVA_HOME ? join(process.env.JAVA_HOME, 'bin', 'java') : 'java'
const children = new Set()
let stopping = false

function stop(code) {
  if (stopping) return
  stopping = true
  for (const child of children) child.kill()
  process.exitCode = code
}

function launch(program, args) {
  const child = spawn(program, args, { stdio: 'inherit' })
  children.add(child)
  child.on('error', err => { console.error(err.message); stop(1) })
  child.on('exit', code => { children.delete(child); stop(code ?? 1) })
}

function prepare() {
  const stamp = 'frontend/node_modules/.daymark-lock'
  const fingerprint = createHash('sha256').update(readFileSync('frontend/package-lock.json')).digest('hex')
  if (!existsSync('frontend/node_modules/vite/bin/vite.js') ||
      !existsSync(stamp) || readFileSync(stamp, 'utf8') !== fingerprint) {
    console.log('Installing frontend packages from the lockfile…')
    execFileSync(windows ? 'npm.cmd' : 'npm', ['ci', '--no-audit', '--no-fund'],
      { cwd: 'frontend', stdio: 'inherit', shell: windows })
    writeFileSync(stamp, fingerprint)
  }
  console.log('Building the Daymark API with the Maven wrapper…')
  execFileSync(windows ? 'mvnw.cmd' : './mvnw', ['-q', '-DskipTests', 'package'],
    { stdio: 'inherit', shell: windows })
}

try {
  prepare()
  process.on('SIGINT', () => stop(0))
  process.on('SIGTERM', () => stop(0))
  launch(java, ['-jar', 'target/employee-management-system-0.0.1-SNAPSHOT.jar',
    '--spring.profiles.active=demo', '--server.port=8080'])
  for (let attempt = 0; !stopping; attempt++) {
    if (attempt >= 120) throw new Error('The API did not start within 60 seconds.')
    await delay(500)
    try {
      const probe = await fetch('http://127.0.0.1:8080/api/dashboard/stats', { signal: AbortSignal.timeout(1000) })
      if (probe.status === 401) break
    } catch { /* Spring Boot is still starting. */ }
  }
  if (!stopping) {
    launch(process.execPath, ['frontend/node_modules/vite/bin/vite.js', 'frontend', '--mode', 'demo'])
  }
} catch (error) {
  console.error(error.message)
  console.error('Check Java 21, Node.js, npm and the troubleshooting section in README-VSCODE.md.')
  stop(1)
}
