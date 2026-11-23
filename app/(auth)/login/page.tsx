import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'
import { signIn } from '../actions'

export const metadata = { title: 'Log in' }

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { error } = await searchParams
  return (
    <>
      <PublicHeader />
      <main>
        <form className="card formcard" action={signIn}>
          <h1>Welcome back</h1>
          <p className="note" style={{ marginTop: 0 }}>Hey mama, let&apos;s pick up where you left off.</p>
          {error && <p className="error" role="alert">{error}</p>}
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" autoComplete="email" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" autoComplete="current-password" required />
          <button className="btn" style={{ width: '100%', marginTop: 16 }}>Log in</button>
          <p className="note" style={{ textAlign: 'center' }}>
            <Link href="/forgot">Forgot your password?</Link> · <Link href="/signup">Create an account</Link>
          </p>
        </form>
      </main>
    </>
  )
}
