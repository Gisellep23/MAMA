import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'
import { signUp } from '../actions'

export const metadata = { title: 'Create your free account' }

export default async function SignUpPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <>
      <PublicHeader />
      <main>
        <form className="card formcard" action={signUp}>
          <h1>Create your free account</h1>
          <p className="note" style={{ marginTop: 0 }}>One platform. Every chapter. It takes under a minute.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
          <p className="note">At least 8 characters.</p>
          <label className="tog">
            <input type="checkbox" name="consent" required />
            <span>
              I agree to the <Link href="/privacy">privacy notice</Link>. My health information is only used with my consent.
            </span>
          </label>
          <button className="btn" style={{ width: '100%', marginTop: 12 }}>Create my account</button>
          <p className="note" style={{ textAlign: 'center' }}>
            Already have an account? <Link href="/login">Log in</Link>
          </p>
        </form>
      </main>
    </>
  )
}
