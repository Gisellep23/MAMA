import { PublicHeader } from '@/components/PublicHeader'

export const metadata = { title: 'Privacy' }

export default function Privacy() {
  return (
    <>
      <PublicHeader />
      <main>
        <article className="prose">
          <div className="ptitle"><h1>Privacy at MAMA</h1></div>
          <p className="note">Draft summary for development. Replace with a lawyer-reviewed privacy policy before launch.</p>
          <h2>Your information is yours</h2>
          <p>Cycle, fertility, pregnancy and family information is among the most personal information there is. MAMA collects what you choose to enter so it can personalize your experience.</p>
          <h2>MAMA AI uses only what you allow</h2>
          <p>In MAMA AI you choose which context it may use: your health chapter, your children&apos;s ages, appointments and tasks, food preferences, and mood check-ins. Switch any of them off at any time. Messages you send are processed by our AI provider to generate a reply.</p>
          <h2>Export or delete everything</h2>
          <p>In Settings you can download all of your data, or permanently delete your account and everything in it.</p>
          <h2>Security</h2>
          <p>Data is encrypted in transit and at rest by our database provider, and every record is locked to your account with row-level security.</p>
        </article>
      </main>
    </>
  )
}
