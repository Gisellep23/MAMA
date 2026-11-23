import { redirect } from 'next/navigation'
import { PublicHeader } from '@/components/PublicHeader'
import { getUser } from '@/lib/supabase/server'
import { setNewPassword } from '../actions'

export const metadata = { title: 'Choose a new password' }

export default async function ResetPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { user } = await getUser()
  if (!user) redirect('/forgot')
  const { error } = await searchParams
  return (
    <>
      <PublicHeader signedIn />
      <main>
        <form className="card formcard" action={setNewPassword}>
          <h1>Choose a new password</h1>
          {error && <p className="error" role="alert">{error}</p>}
          <label htmlFor="password">New password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <button className="btn" style={{ width: '100%', marginTop: 16 }}>Save password</button>
        </form>
      </main>
    </>
  )
}
