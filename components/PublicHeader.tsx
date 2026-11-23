import Link from 'next/link'
import { Logo } from './Icon'

export function PublicHeader({ signedIn = false }: { signedIn?: boolean }) {
  return (
    <header className="bar">
      <Link className="logo" href="/" aria-label="MAMA home">
        <Logo />
        MAMA
      </Link>
      <nav className="toplinks pub" aria-label="Main">
        <Link href="/#ai">MAMA AI</Link>
        <Link href="/#chapters">Chapters</Link>
        <Link href="/#plans">Membership</Link>
        {signedIn ? (
          <Link className="btn sm" href="/dashboard">Open MAMA</Link>
        ) : (
          <>
            <Link href="/login">Log in</Link>
            <Link className="btn sm" href="/signup">Join free</Link>
          </>
        )}
      </nav>
    </header>
  )
}
