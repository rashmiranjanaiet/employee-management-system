import { randomBytes } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const values = [
  'MYSQL_ROOT_PASSWORD=' + randomBytes(24).toString('hex'),
  'MYSQL_PASSWORD=' + randomBytes(24).toString('hex'),
  'JWT_SECRET=' + randomBytes(48).toString('base64'),
  'ADMIN_PASSWORD=' + randomBytes(16).toString('hex'),
]
try {
  writeFileSync(new URL('../.env', import.meta.url), values.join('\n') + '\n', { mode: 0o600, flag: 'wx' })
  console.log('Created .env. Use ADMIN_PASSWORD there for the first MySQL login as admin.')
} catch (err) {
  if (err.code !== 'EEXIST') throw err
  console.log('Keeping your existing .env file. No credentials changed.')
}
