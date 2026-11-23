import { loadMe } from '@/lib/data'
import { CHAPTERS } from '@/lib/types'
import { deleteAccount, saveProfile } from './actions'
import { TimezoneField } from './TimezoneField'

export const metadata = { title: 'Settings' }

export default async function SettingsPage({ searchParams }: { searchParams: Promise<{ error?: string; saved?: string }> }) {
  const { profile, user } = await loadMe()
  const { error, saved } = await searchParams
  return (
    <>
      <div className="ptitle">
        <div>
          <h1>Settings</h1>
          <p>{user.email} · MAMA {profile.plan === 'free' ? 'Free' : profile.plan === 'plus' ? 'Plus' : 'Family'}</p>
        </div>
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      {saved && <p className="ok" role="status">Saved.</p>}
      <div className="cols">
        <form className="card" action={saveProfile}>
          <h2>You and your chapter</h2>
          <label htmlFor="first_name">First name</label>
          <input id="first_name" name="first_name" defaultValue={profile.first_name ?? ''} maxLength={60} />
          <label htmlFor="chapter">Your chapter</label>
          <select id="chapter" name="chapter" defaultValue={profile.chapter}>
            {Object.entries(CHAPTERS).map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
          <div className="two">
            <div>
              <label htmlFor="last_period_start">Last period started</label>
              <input id="last_period_start" name="last_period_start" type="date" defaultValue={profile.last_period_start ?? ''} />
            </div>
            <div>
              <label htmlFor="cycle_length">Cycle length (days)</label>
              <input id="cycle_length" name="cycle_length" type="number" min={15} max={60} defaultValue={profile.cycle_length} />
            </div>
          </div>
          <label htmlFor="due_date">Due date (Pregnancy mode)</label>
          <input id="due_date" name="due_date" type="date" defaultValue={profile.due_date ?? ''} />
          <TimezoneField saved={profile.timezone} />
          <button className="btn" style={{ marginTop: 16 }}>Save</button>
        </form>

        <div className="card">
          <h2>Your data</h2>
          <p>Download everything MAMA stores about you, in a file you can keep.</p>
          <a className="btn ghost" href="/api/account/export" download>Download my data</a>
          <form action="/auth/signout" method="post" style={{ marginTop: 14 }}>
            <button className="btn ghost">Sign out</button>
          </form>
        </div>

        <form className="card" action={deleteAccount}>
          <h2>Delete my account</h2>
          <p>This permanently deletes your account, your family profiles, plans, check-ins and MAMA AI history. It cannot be undone.</p>
          <label htmlFor="confirm">Type DELETE to confirm</label>
          <input id="confirm" name="confirm" autoComplete="off" required />
          <button className="btn danger" style={{ marginTop: 14 }}>Delete everything</button>
        </form>
      </div>
    </>
  )
}
