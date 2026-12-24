#!/usr/bin/env node
// Email a Life Story update to every confirmed subscriber.
//
//   npm run send-update -- --subject "New chapter: 1B" --file updates/2027-01.txt --test you@example.com
//   npm run send-update -- --subject "New chapter: 1B" --file updates/2027-01.txt
//
// The message file is plain text; blank lines separate paragraphs.
// Reads LIFE_STORY_ADMIN_SECRET and SITE_URL from the environment or .env.local.
import { existsSync, readFileSync } from 'node:fs'
import { createInterface } from 'node:readline/promises'

if (existsSync('.env.local')) process.loadEnvFile('.env.local')

const args = process.argv.slice(2)
const arg = (name) => {
  const index = args.indexOf(`--${name}`)
  return index === -1 ? undefined : args[index + 1]
}

const subject = arg('subject')
const file = arg('file')
const testTo = arg('test')
const link = arg('link')
const site = (arg('site') ?? process.env.SITE_URL ?? 'http://localhost:5173').replace(/\/$/, '')
const secret = process.env.LIFE_STORY_ADMIN_SECRET

if (!subject || !file) {
  console.error('Usage: npm run send-update -- --subject "..." --file message.txt [--test you@example.com] [--link URL] [--site URL]')
  process.exit(1)
}
if (!secret) {
  console.error('Set LIFE_STORY_ADMIN_SECRET in .env.local first.')
  process.exit(1)
}

const message = readFileSync(file, 'utf8')

if (!testTo) {
  const rl = createInterface({ input: process.stdin, output: process.stdout })
  const answer = await rl.question(`Send "${subject}" to ALL confirmed subscribers via ${site}? (yes/no) `)
  rl.close()
  if (answer.trim().toLowerCase() !== 'yes') {
    console.log('Cancelled.')
    process.exit(0)
  }
}

const response = await fetch(`${site}/api/send-update`, {
  body: JSON.stringify({ link, message, subject, testTo }),
  headers: { Authorization: `Bearer ${secret}`, 'Content-Type': 'application/json' },
  method: 'POST',
})
const result = await response.json().catch(() => ({}))
if (!response.ok) {
  console.error(`Failed (${response.status}):`, result.error ?? result)
  process.exit(1)
}
console.log(result.test ? `Test email sent to ${testTo}.` : `Sent to ${result.sent} subscriber(s).`)
