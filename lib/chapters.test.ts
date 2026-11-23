import { test } from 'node:test'
import assert from 'node:assert/strict'
import { addDays, diffDays, cycleEstimate, pregnancy, childStage, postpartumWeek, todayIn, chapterSummary } from './chapters.ts'

test('date math crosses DST and month ends', () => {
  assert.equal(addDays('2026-03-07', 2), '2026-03-09')
  assert.equal(addDays('2026-11-01', -1), '2026-10-31')
  assert.equal(diffDays('2026-02-27', '2026-03-01'), 2)
  assert.equal(addDays('2028-02-28', 1), '2028-02-29')
})

test('todayIn uses the user timezone', () => {
  const late = new Date('2026-11-24T03:30:00Z') // 10:30pm Nov 23 in New York
  assert.equal(todayIn('America/New_York', late), '2026-11-23')
  assert.equal(todayIn('Europe/London', late), '2026-11-24')
})

test('cycle estimate', () => {
  const c = cycleEstimate('2026-11-07', 28, '2026-11-23')
  assert.equal(c.day, 17)
  assert.equal(c.next, '2026-12-05')
  assert.equal(c.ovulation, '2026-11-21')
  assert.equal(c.fertileStart, '2026-11-16')
  assert.equal(c.fertileEnd, '2026-11-22')
  assert.equal(c.inFertileWindow, false)
  assert.equal(c.lateBy, 0)
  assert.equal(cycleEstimate('2026-10-01', 28, '2026-11-02').lateBy, 4)
})

test('pregnancy from due date', () => {
  const p = pregnancy('2027-02-11', '2026-11-23') // 80 days left
  assert.equal(p.weeks, 28)
  assert.equal(p.days, 4)
  assert.equal(p.trimester, 3)
  assert.equal(p.daysLeft, 80)
  assert.equal(p.size, 'a coconut')
  assert.equal(pregnancy('2026-11-23', '2026-11-23').weeks, 40)
})

test('child stages', () => {
  assert.equal(childStage({ name: 'Leo', status: 'born', date: '2026-07-21' }, '2026-11-23').key, 'infant')
  assert.equal(childStage({ name: 'Ava', status: 'born', date: '2019-08-25' }, '2026-11-23').key, 'school')
  assert.equal(childStage({ name: 'Noah', status: 'born', date: '2012-10-14' }, '2026-11-23').key, 'teen')
  assert.equal(childStage({ name: 'Baby', status: 'expecting', date: '2027-02-11' }, '2026-11-23').key, 'pregnancy')
  assert.equal(postpartumWeek('2026-07-21', '2026-11-23'), 18)
})

test('chapter summary for the AI', () => {
  const s = chapterSummary({ chapter: 'pregnant', last_period_start: null, cycle_length: 28, due_date: '2027-02-11' }, [], '2026-11-23')
  assert.match(s, /28 weeks 4 days/)
})
