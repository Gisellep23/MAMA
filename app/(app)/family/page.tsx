import { Icon } from '@/components/Icon'
import { loadMe } from '@/lib/data'
import { STAGES, childStage } from '@/lib/chapters'
import { addChild, deleteChild, updateChild } from '../actions'

export const metadata = { title: 'Family' }

export default async function FamilyPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { children, today } = await loadMe()
  const { error } = await searchParams
  return (
    <>
      <div className="ptitle">
        <div>
          <h1>My children</h1>
          <p>Every child gets guidance for their own stage, from pregnancy through the teenage years.</p>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <div className="cols">
        {children.map((c) => {
          const s = childStage(c, today)
          const st = STAGES[s.key]
          return (
            <div className="card" key={c.id}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
                <div className="av" style={{ width: 60, height: 60, fontSize: 24 }}>{c.name[0]?.toUpperCase()}</div>
                <div>
                  <h2 style={{ fontSize: 26 }}>{c.name}</h2>
                  <span className="stg">{st.name} · {s.age}{s.sub ? ` · ${s.sub}` : ''}</span>
                </div>
              </div>
              <p style={{ margin: '14px 0 4px', fontWeight: 700 }}>At this stage</p>
              <ul style={{ margin: 0, paddingLeft: 20 }}>
                {st.focus.map((f) => <li key={f} style={{ margin: '4px 0' }}>{f}</li>)}
              </ul>
              <details style={{ marginTop: 14 }}>
                <summary style={{ cursor: 'pointer', fontWeight: 700, minHeight: 44, display: 'flex', alignItems: 'center' }}>Edit {c.name}</summary>
                <form action={updateChild.bind(null, c.id)}>
                  <ChildFields name={c.name} date={c.date} status={c.status} idPrefix={c.id} />
                  <div className="row" style={{ marginTop: 14 }}>
                    <button className="btn sm">Save</button>
                  </div>
                </form>
                <form action={deleteChild.bind(null, c.id)} style={{ marginTop: 10 }}>
                  <button className="btn ghost sm">Remove {c.name}</button>
                </form>
              </details>
            </div>
          )
        })}

        <form className="card" action={addChild}>
          <h2>Add a child or pregnancy</h2>
          <ChildFields idPrefix="new" />
          <button className="btn" style={{ marginTop: 16 }}><Icon name="plus" /> Add</button>
        </form>
      </div>
    </>
  )
}

function ChildFields({ name = '', date = '', status = 'born', idPrefix }: { name?: string; date?: string; status?: string; idPrefix: string }) {
  return (
    <>
      <label htmlFor={`${idPrefix}-name`}>Name or nickname</label>
      <input id={`${idPrefix}-name`} name="name" defaultValue={name} required maxLength={60} />
      <div className="two">
        <div>
          <label htmlFor={`${idPrefix}-status`}>Status</label>
          <select id={`${idPrefix}-status`} name="status" defaultValue={status}>
            <option value="born">Born</option>
            <option value="expecting">Expecting</option>
          </select>
        </div>
        <div>
          <label htmlFor={`${idPrefix}-date`}>Birth or due date</label>
          <input id={`${idPrefix}-date`} name="date" type="date" defaultValue={date} required />
        </div>
      </div>
    </>
  )
}
