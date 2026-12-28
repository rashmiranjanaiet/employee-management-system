import { setTimeout as delay } from 'node:timers/promises'
import assert from 'node:assert/strict'

const origin = 'http://127.0.0.1:8081'
const login = JSON.stringify({ username: 'admin', password: process.env.ADMIN_PASSWORD })

for (let i = 0; i < 60; i++) {
  const result = await fetch(origin + '/api/auth/login', {
    method: 'POST', body: login,
    headers: { 'Content-Type': 'application/json', Origin: origin },
    signal: AbortSignal.timeout(5000),
  }).catch(() => null)
  if (result?.ok) {
    const session = await result.json()
    const response = await fetch(origin + '/api/dashboard/stats', {
      headers: { Authorization: 'Bearer ' + session.token },
    })
    assert.equal(response.status, 200)
    assert.equal((await response.json()).monthlyHires.length, 12)
    console.log('The MySQL workspace accepted the administrator login and returned a full year of hiring data.')
    break
  }
  if (i === 59) throw new Error('Daymark login failed. Check docker compose logs backend.')
  await delay(2000)
}
