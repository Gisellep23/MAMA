'use client'

import { useEffect, useState } from 'react'
import { Icon } from '@/components/Icon'
import { completeOnboarding } from './actions'

const CHAPTERS = [
  ['cycle', 'Tracking my cycle'],
  ['ttc', 'Trying to conceive'],
  ['pregnant', 'Pregnant'],
  ['postpartum', 'Had a baby this year'],
] as const

export function OnboardingForm({ error }: { error?: string }) {
  const [chapter, setChapter] = useState<string>('cycle')
  const [kids, setKids] = useState<number[]>(chapter === 'postpartum' ? [0] : [])
  const [tz, setTz] = useState('America/New_York')
  const [pending, setPending] = useState(false)

  useEffect(() => {
    try {
      setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || 'America/New_York')
    } catch {}
  }, [])

  useEffect(() => {
    if (chapter === 'postpartum' && kids.length === 0) setKids([Date.now()])
  }, [chapter, kids.length])

  return (
    <form className="card formcard" action={completeOnboarding} onSubmit={() => setPending(true)}>
      <h1>Welcome to MAMA</h1>
      <p className="note" style={{ marginTop: 0 }}>Tell us where you are right now. You can change chapters or add children any time.</p>
      {error && <p className="error" role="alert">{error}</p>}
      <input type="hidden" name="timezone" value={tz} />

      <label htmlFor="first_name">Your first name</label>
      <input id="first_name" name="first_name" autoComplete="given-name" required maxLength={60} />

      <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
        <legend style={{ fontWeight: 700, fontSize: 14, margin: '14px 0 6px' }}>Your chapter</legend>
        <div className="opt">
          {CHAPTERS.map(([k, l]) => (
            <label key={k}>
              <input type="radio" name="chapter" value={k} checked={chapter === k} onChange={() => setChapter(k)} />
              <span>{l}</span>
            </label>
          ))}
        </div>
      </fieldset>

      {(chapter === 'cycle' || chapter === 'ttc') && (
        <div className="two">
          <div>
            <label htmlFor="last_period_start">Last period started</label>
            <input id="last_period_start" name="last_period_start" type="date" />
          </div>
          <div>
            <label htmlFor="cycle_length">Usual cycle length (days)</label>
            <input id="cycle_length" name="cycle_length" type="number" min={15} max={60} defaultValue={28} inputMode="numeric" />
          </div>
        </div>
      )}
      {chapter === 'pregnant' && (
        <div className="two">
          <div>
            <label htmlFor="due_date">Due date</label>
            <input id="due_date" name="due_date" type="date" required />
          </div>
          <div>
            <label htmlFor="baby_name">Baby&apos;s nickname</label>
            <input id="baby_name" name="baby_name" placeholder="Baby" maxLength={60} />
          </div>
        </div>
      )}

      <p style={{ fontWeight: 700, fontSize: 14, margin: '18px 0 0' }}>
        {chapter === 'postpartum' ? 'Your children (add your new baby)' : 'Children (optional)'}
      </p>
      {kids.map((key, i) => (
        <div className="childrow" key={key}>
          <div className="ch" style={{ marginBottom: 0 }}>
            <label htmlFor={`cn-${key}`}>Child {i + 1}</label>
            <button type="button" className="x" aria-label="Remove child" onClick={() => setKids(kids.filter((k) => k !== key))}>
              <Icon name="x" />
            </button>
          </div>
          <div className="two">
            <input id={`cn-${key}`} name="child_name" placeholder="Name or nickname" required maxLength={60} aria-label="Child's name" />
            <input name="child_date" type="date" required aria-label="Birth date" />
          </div>
        </div>
      ))}
      <button type="button" className="btn ghost sm" style={{ marginTop: 12 }} onClick={() => setKids([...kids, Date.now()])}>
        <Icon name="plus" /> Add a child
      </button>

      <button className="btn" style={{ width: '100%', marginTop: 20 }} disabled={pending}>
        {pending ? 'Setting things up…' : 'Start using MAMA'}
      </button>
    </form>
  )
}
