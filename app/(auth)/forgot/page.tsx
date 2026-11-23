import { PublicHeader } from '@/components/PublicHeader'
import { requestReset } from '../actions'

export const metadata = { title: 'Reset your password' }

export default async function ForgotPage({ searchParams }: { searchParams: Promise<{ sent?: string }> }) {
  const { sent } = await searchParams
  return (
    <>
      <PublicHeader />
      <main>
        <form className="card formcard" action={requestReset}>
          <h1>Reset your password</h1>
          {sent ? (
            <p className="ok" role="status">If that email has a MAMA account, a reset link is on its way.</p>
          ) : (
            <p className="note" style={{ marginTop: 0 }}>We&apos;ll email you a link to choose a new password.</p>
          )}
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <button className="btn" style={{ width: '100%', marginTop: 16 }}>Send reset link</button>
        </form>
      </main>
    </>
  )
}
