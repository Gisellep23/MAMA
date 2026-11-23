import { Icon } from '@/components/Icon'
import { loadMe } from '@/lib/data'
import { KINDS, type Task } from '@/lib/types'
import { addDays, prettyDay } from '@/lib/chapters'
import { addTask, deleteTask, toggleTask } from '../actions'

export const metadata = { title: 'Plan' }

function fmtTime(t: string | null) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export default async function PlanPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { supabase, user, children, today } = await loadMe()
  const { error } = await searchParams
  // Upcoming items, plus anything earlier that is still open.
  const { data } = await supabase
    .from('tasks')
    .select('*')
    .eq('user_id', user.id)
    .or(`date.gte.${today},done.eq.false`)
    .order('date')
    .order('time', { nullsFirst: false })
    .limit(200)
  const tasks = (data ?? []) as Task[]
  const groups = new Map<string, Task[]>()
  for (const t of tasks) groups.set(t.date, [...(groups.get(t.date) ?? []), t])
  const label = (d: string) => (d < today ? 'Earlier, still open' : d === today ? 'Today' : d === addDays(today, 1) ? 'Tomorrow' : prettyDay(d))
  const who = (t: Task) => (t.who === 'child' ? children.find((c) => c.id === t.child_id)?.name ?? 'Child' : t.who === 'family' ? 'Family' : 'You')

  return (
    <>
      <div className="ptitle">
        <div>
          <h1>Your family&apos;s week</h1>
          <p>Appointments, school, to-dos and time for you, in one place.</p>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="cols">
        <form className="card" action={addTask}>
          <h2>Add to the plan</h2>
          <label htmlFor="title">What is it?</label>
          <input id="title" name="title" required maxLength={200} placeholder="e.g. 6-month checkup, science fair" />
          <div className="two">
            <div>
              <label htmlFor="date">Date</label>
              <input id="date" name="date" type="date" required defaultValue={today} />
            </div>
            <div>
              <label htmlFor="time">Time (optional)</label>
              <input id="time" name="time" type="time" />
            </div>
          </div>
          <div className="two">
            <div>
              <label htmlFor="kind">Type</label>
              <select id="kind" name="kind" defaultValue="todo">
                {Object.entries(KINDS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="who">For</label>
              <select id="who" name="who" defaultValue="me">
                <option value="me">You</option>
                <option value="family">Whole family</option>
                {children.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
          <button className="btn" style={{ marginTop: 16 }}><Icon name="plus" /> Add</button>
        </form>

        {[...groups.entries()].map(([d, list]) => (
          <div className="card" key={d}>
            <h2 style={{ fontSize: 20, marginBottom: 6 }}>{label(d)}</h2>
            {list.map((t) => (
              <div className={`item${t.done ? ' done' : ''}`} key={t.id}>
                <form action={toggleTask.bind(null, t.id, !t.done)}>
                  <button className={`chk${t.done ? ' on' : ''}`} aria-label={t.done ? `Mark ${t.title} not done` : `Mark ${t.title} done`}>
                    {t.done && <Icon name="check" />}
                  </button>
                </form>
                <div className="time">{fmtTime(t.time)}</div>
                <div className="t">
                  <span>{t.title}</span>
                  <small><i className="kd" style={{ background: KINDS[t.kind].color }} />{KINDS[t.kind].label} · {who(t)}</small>
                </div>
                <form action={deleteTask.bind(null, t.id)}>
                  <button className="x" aria-label={`Delete ${t.title}`}><Icon name="x" /></button>
                </form>
              </div>
            ))}
          </div>
        ))}
        {groups.size === 0 && <div className="card empty">Your week is clear. Add an appointment or a to-do.</div>}
      </div>
    </>
  )
}
