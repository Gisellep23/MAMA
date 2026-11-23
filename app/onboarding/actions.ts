'use server'

import { redirect } from 'next/navigation'
import { getUser } from '@/lib/supabase/server'
import { dateField, textField } from '@/lib/data'
import type { Chapter } from '@/lib/types'

const CH: Chapter[] = ['cycle', 'ttc', 'pregnant', 'postpartum']

export async function completeOnboarding(formData: FormData) {
  const { supabase, user } = await getUser()
  if (!user) redirect('/login')

  const chapter = (CH.includes(formData.get('chapter') as Chapter) ? formData.get('chapter') : 'cycle') as Chapter
  const due = dateField(formData, 'due_date')
  if (chapter === 'pregnant' && !due) redirect('/onboarding?error=' + encodeURIComponent('Add your due date to start Pregnancy mode.'))

  const cycleLength = Math.min(60, Math.max(15, Number(formData.get('cycle_length')) || 28))
  const tz = textField(formData, 'timezone', 64) || 'America/New_York'

  // Children rows come in as parallel arrays.
  const names = formData.getAll('child_name').map((v) => String(v).trim().slice(0, 60))
  const dates = formData.getAll('child_date').map((v) => String(v))
  type NewChild = { user_id: string; name: string; status: 'born' | 'expecting'; date: string }
  const kids: NewChild[] = names
    .map((name, i): NewChild => ({ user_id: user.id, name, status: 'born', date: dates[i] ?? '' }))
    .filter((k) => k.name && /^\d{4}-\d{2}-\d{2}$/.test(k.date))
  if (chapter === 'pregnant' && due) {
    kids.push({ user_id: user.id, name: textField(formData, 'baby_name', 60) || 'Baby', status: 'expecting', date: due })
  }

  const { error } = await supabase
    .from('profiles')
    .update({
      first_name: textField(formData, 'first_name', 60) || null,
      chapter,
      due_date: chapter === 'pregnant' ? due : null,
      last_period_start: dateField(formData, 'last_period_start'),
      cycle_length: cycleLength,
      timezone: tz,
      onboarded_at: new Date().toISOString(),
    })
    .eq('id', user.id)
  if (error) redirect('/onboarding?error=' + encodeURIComponent('Something went wrong saving your profile. Please try again.'))

  if (kids.length) {
    const { error: kidErr } = await supabase.from('children').insert(kids)
    if (kidErr) redirect('/family?error=' + encodeURIComponent('Your profile is saved, but we could not add your children. Add them here.'))
  }
  redirect('/dashboard')
}
