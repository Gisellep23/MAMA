import { AppNav } from '@/components/AppNav'
import { loadMe } from '@/lib/data'

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { profile } = await loadMe()
  const initial = (profile.first_name?.trim()?.[0] ?? 'M').toUpperCase()
  return (
    <>
      <AppNav initial={initial} />
      <main className="app">{children}</main>
    </>
  )
}
