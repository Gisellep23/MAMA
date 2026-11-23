'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { loadMe, dateField, textField } from '@/lib/data'
import { createAdminClient } from '@/lib/supabase/admin'
import type { AiContext, Chapter } from '@/lib/types'

const CH: Chapter[] = ['cycle', 'ttc', 'pregnant', 'postpartum']

export async function saveProfile(formData: FormData) {
  const { supabase, user, children } = await loadMe()
  const chapter = (CH.includes(formData.get('chapter') as Chapter) ? formData.get('chapter') : 'cycle') as Chapter
  const due = dateField(formData, 'due_date')
  if (chapter === 'pregnant' && !due) redirect('/settings?error=' + encodeURIComponent('Add a due date for Pregnancy mode.'))

  await supabase
    .from('profiles')
    .update({
      first_name: textField(formData, 'first_name', 60) || null,
      chapter,
      due_date: chapter === 'pregnant' ? due : null,
      last_period_start: dateField(formData, 'last_period_start'),
      cycle_length: Math.min(60, Math.max(15, Number(formData.get('cycle_length')) || 28)),
      timezone: textField(formData, 'timezone', 64) || 'America/New_York',
    })
    .eq('id', user.id)

  // Starting Pregnancy mode adds the expected baby to the family, once.
  if (chapter === 'pregnant' && due && !children.some((c) => c.status === 'expecting')) {
    await supabase.from('children').insert({ user_id: user.id, name: 'Baby', status: 'expecting', date: due })
  }
  revalidatePath('/', 'layout')
  redirect('/settings?saved=1')
}

export async function saveAiSettings(formData: FormData) {
  const { supabase, user } = await loadMe()
  const ctx: AiContext = {
    chapter: formData.get('chapter') === 'on',
    children: formData.get('children') === 'on',
    tasks: formData.get('tasks') === 'on',
    food: formData.get('food') === 'on',
    mood: formData.get('mood') === 'on',
  }
  await supabase
    .from('profiles')
    .update({ ai_context: ctx, food_preferences: textField(formData, 'food_preferences', 1000) })
    .eq('id', user.id)
  revalidatePath('/ai')
  redirect('/ai?saved=1')
}

export async function clearConversation() {
  const { supabase, user } = await loadMe()
  await supabase.from('ai_messages').delete().eq('user_id', user.id)
  revalidatePath('/ai')
  redirect('/ai')
}

/** Permanently deletes the account. Every table cascades from auth.users, so all data goes with it. */
export async function deleteAccount(formData: FormData) {
  const { supabase, user } = await loadMe()
  if (String(formData.get('confirm') ?? '').trim().toUpperCase() !== 'DELETE') {
    redirect('/settings?error=' + encodeURIComponent('Type DELETE to confirm.'))
  }
  const admin = createAdminClient()
  const { error } = await admin.auth.admin.deleteUser(user.id)
  if (error) redirect('/settings?error=' + encodeURIComponent('We could not delete your account. Please contact support.'))
  await supabase.auth.signOut()
  redirect('/?deleted=1')
}
