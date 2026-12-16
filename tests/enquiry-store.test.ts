import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { describe, it } from 'node:test'
import type { BriefRecord } from '@/lib/brief-record'
import { briefEnquiryRow, contactEnquiryRow, saveEnquiry } from '@/lib/enquiry-store'

const record: BriefRecord = {
  v: 1,
  ref: 'SS-261216-7K4Q',
  path: 'build',
  submittedAt: '2026-12-16T12:00:00.000Z',
  contact: {
    name: ' Alex Example ',
    email: 'alex@example.com ',
    phone: '082 000 0000',
    company: 'Example Co',
    message: 'Please call me.\n',
  },
  answers: [['Project idea', 'A website & booking flow']],
  estimate: { kind: 'website', recommendation: 'R 20 000 – R 30 000' },
  page: 'https://stackstudio.co.za/start',
}

const migration = readFileSync(
  new URL('../supabase/migrations/20261216120000_enquiries.sql', import.meta.url),
  'utf8',
)

describe('enquiry rows', () => {
  it('maps a brief to the columns visitors may insert', () => {
    const row = briefEnquiryRow(record)
    assert.equal(row.kind, 'brief')
    assert.equal(row.reference, 'SS-261216-7K4Q')
    assert.equal(row.name, 'Alex Example')
    assert.equal(row.email, 'alex@example.com')
    assert.equal(row.message, 'Please call me.')
    assert.deepEqual(row.answers, [['Project idea', 'A website & booking flow']])
    assert.deepEqual(row.estimate, { kind: 'website', recommendation: 'R 20 000 – R 30 000' })
  })

  it('maps a contact message on one subject line', () => {
    const row = contactEnquiryRow(
      { name: 'Sam', email: 'sam@example.com', subject: 'Hi\nthere', message: ' Question ' },
      'https://stackstudio.co.za/contact',
    )
    assert.equal(row.kind, 'contact')
    assert.equal(row.reference, null)
    assert.equal(row.subject, 'Hi there')
    assert.equal(row.message, 'Question')
    assert.equal(row.estimate, null)
  })

  it('only sends columns the database grants to visitors', () => {
    const granted = migration
      .match(/grant insert \(([^)]+)\)/)?.[1]
      ?.split(',')
      .map((column) => column.trim())
      .sort()
    assert.deepEqual(Object.keys(briefEnquiryRow(record)).sort(), granted)
    assert.deepEqual(
      Object.keys(
        contactEnquiryRow({ name: 'a', email: 'b', subject: 'c', message: 'd' }, ''),
      ).sort(),
      granted,
    )
  })
})

describe('saveEnquiry', () => {
  it('inserts with the publishable key and asks for nothing back', async () => {
    const calls: { url: string; init: RequestInit }[] = []
    const fetchImpl = (async (url: string, init: RequestInit) => {
      calls.push({ url, init })
      return new Response(null, { status: 201 })
    }) as typeof fetch

    await saveEnquiry(
      briefEnquiryRow(record),
      { url: 'https://abc.supabase.co/', key: 'sb_publishable_test' },
      fetchImpl,
    )

    assert.equal(calls.length, 1)
    const call = calls[0]
    assert.ok(call)
    assert.equal(call.url, 'https://abc.supabase.co/rest/v1/enquiries')
    assert.equal(call.init.method, 'POST')
    const headers = call.init.headers as Record<string, string>
    assert.equal(headers.apikey, 'sb_publishable_test')
    assert.equal(headers.Prefer, 'return=minimal')
    assert.equal(headers.Authorization, undefined)
    assert.equal(JSON.parse(String(call.init.body)).reference, 'SS-261216-7K4Q')
  })

  it('also sends a legacy anon JWT as the bearer token', async () => {
    let headers: Record<string, string> = {}
    const fetchImpl = (async (_url: string, init: RequestInit) => {
      headers = init.headers as Record<string, string>
      return new Response(null, { status: 201 })
    }) as typeof fetch
    await saveEnquiry(
      briefEnquiryRow(record),
      { url: 'https://abc.supabase.co', key: 'eyJabc' },
      fetchImpl,
    )
    assert.equal(headers.Authorization, 'Bearer eyJabc')
  })

  it('throws with the status when the database refuses the row', async () => {
    const fetchImpl = (async () =>
      new Response('{"message":"Too many enquiries"}', { status: 400 })) as typeof fetch
    await assert.rejects(
      saveEnquiry(briefEnquiryRow(record), { url: 'https://abc.supabase.co', key: 'k' }, fetchImpl),
      /\(400\).*Too many enquiries/,
    )
  })
})
