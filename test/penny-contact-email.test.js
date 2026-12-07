import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { PENNY_EMAIL, PENNY_WEBSITE_SUBJECT, PENNY_CONTACT_HREF, pennyWebsiteMailto, websiteContactEmail } from '../src/components/penny-contact-email.js'

test('website email targets Penny and exact Gmail routing phrase', () => {
  const url = new URL(PENNY_CONTACT_HREF)
  assert.equal(url.protocol, 'mailto:')
  assert.equal(url.pathname, 'penny@wildcarddev.com')
  assert.equal(url.searchParams.get('subject'), "♠ WildCard DEV | Penny, You've Got Mail!")
  assert.equal(url.searchParams.get('subject'), PENNY_WEBSITE_SUBJECT)
  assert.equal(url.searchParams.has('body'), false)
  assert.equal(url.searchParams.getAll('subject').length, 1)
})

test('existing inquiry context survives in body, including special characters', () => {
  const body = 'WildCard DEV Automation Inquiry\r\nHi Penny, & ♠'
  const url = new URL(pennyWebsiteMailto(body))
  assert.equal(url.searchParams.get('body'), body)
  assert.equal(url.searchParams.get('subject'), PENNY_WEBSITE_SUBJECT)
})

test('dynamic contact links match Penny case-insensitively without touching other recipients', () => {
  assert.equal(websiteContactEmail('Penny@WildCardDEV.com'), PENNY_CONTACT_HREF)
  assert.equal(websiteContactEmail(PENNY_EMAIL), PENNY_CONTACT_HREF)
  assert.equal(websiteContactEmail('matt@wildcarddev.com'), 'mailto:matt@wildcarddev.com')
  assert.equal(websiteContactEmail('notpenny@wildcarddev.com'), 'mailto:notpenny@wildcarddev.com')
})

test('all identified links and assisted routes use the shared subject', () => {
  const sources = ['src/App.jsx','src/PennyAfterHours.jsx','src/components/AfterHoursDesktop.jsx','src/LittleBlackBook.jsx']
  const [app,mobile,desktop,book] = sources.map(p => readFileSync(new URL('../'+p, import.meta.url),'utf8'))
  for (const source of [app,mobile,desktop,book]) assert.doesNotMatch(source,/mailto:penny@wildcarddev\.com/i)
  assert.equal((app.match(/href=\{PENNY_CONTACT_HREF\}/g)||[]).length,3)
  assert.equal((app.match(/PENNY_CONTACT_HREF,\s*"I'll open a line to Penny\."/g)||[]).length,2)
  assert.match(app,/pennyWebsiteMailto\("WildCard DEV Automation Inquiry/)
  assert.match(mobile,/pennyWebsiteMailto\("Hi Penny/)
  assert.equal((desktop.match(/href=\{PENNY_CONTACT_HREF\}/g)||[]).length,1)
  assert.match(desktop, /<PennyContactCard emailHref=\{PENNY_CONTACT_HREF\}/)
  const contact = readFileSync(new URL('../src/components/PennyContactCard.jsx', import.meta.url),'utf8')
  assert.match(contact, /href=\{emailHref\}/)
  assert.doesNotMatch(contact,/mailto:penny@wildcarddev\.com/i)
  assert.match(book,/href=\{websiteContactEmail\(value\)\}/)
})
