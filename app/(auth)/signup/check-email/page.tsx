import { PublicHeader } from '@/components/PublicHeader'

export const metadata = { title: 'Check your email' }

export default function CheckEmail() {
  return (
    <>
      <PublicHeader />
      <main>
        <div className="card formcard">
          <h1>Check your email</h1>
          <p>We sent you a link to confirm your account. Open it on this device to finish setting up MAMA.</p>
          <p className="note">Nothing there? Check your spam folder, or try signing up again in a few minutes.</p>
        </div>
      </main>
    </>
  )
}
