import 'server-only'
import { cache } from 'react'
import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'
import { todayIn } from '@/lib/chapters'
import type { AiContext, Child, Profile } from '@/lib/types'

const DEFAULT_CTX: AiContext = { chapter: true, children: true, tasks: true, food: true, mood: true }

/**
 * Loads the signed-in user's profile and children for app pages.
 * Redirects to /login when signed out and to /onboarding until onboarding is finished.
 * Cached per request, so the layout and the page share one lookup.
 */
export const loadMe = cache(async (allowUnonboarded: boolean = false) => {
  const { supabase, user } = await getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: children }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single<Profile>(),
    supabase.from('children').select('id,name,status,date').eq('user_id', user.id).order('date', { ascending: true }),
  ])
  if (!profile) redirect('/login?error=' + encodeURIComponent('We could not load your profile. Please sign in again.'))
  if (!profile.onboarded_at && !allowUnonboarded) redirect('/onboarding')

  profile.ai_context = { ...DEFAULT_CTX, ...((profile.ai_context ?? {}) as Partial<AiContext>) }
  return {
    supabase,
    user,
    profile,
    children: (children ?? []) as Child[],
    today: todayIn(profile.timezone || 'America/New_York'),
  }
})

/** Reads a YYYY-MM-DD form field, or null. */
export function dateField(fd: FormData, key: string): string | null {
  const v = String(fd.get(key) ?? '').trim()
  return /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : null
}

export function textField(fd: FormData, key: string, max = 200): string {
  return String(fd.get(key) ?? '').trim().slice(0, max)
}
