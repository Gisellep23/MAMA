import { redirect } from 'next/navigation'
import { PublicHeader } from '@/components/PublicHeader'
import { loadMe } from '@/lib/data'
import { OnboardingForm } from './OnboardingForm'

export const metadata = { title: 'Welcome' }

export default async function Onboarding({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const { profile } = await loadMe(true)
  if (profile.onboarded_at) redirect('/dashboard')
  const { error } = await searchParams
  return (
    <>
      <PublicHeader signedIn />
      <main>
        <OnboardingForm error={error} />
      </main>
    </>
  )
}
