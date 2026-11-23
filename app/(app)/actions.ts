'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { loadMe, dateField, textField } from '@/lib/data'
import { MOODS, type Mood, type TaskKind } from '@/lib/types'

// ───────── mood ─────────
export async function setMood(mood: Mood) {
  if (!MOODS.includes(mood)) return
  const { supabase, user, today } = await loadMe()
  await supabase.from('mood_checkins').upsert({ user_id: user.id, day: today, mood }, { onConflict: 'user_id,day' })
  revalidatePath('/dashboard')
}

// ───────── tasks ─────────
const KINDS: TaskKind[] = ['appt', 'school', 'todo', 'family', 'self']

export async function addTask(formData: FormData) {
  const { supabase, user, children } = await loadMe()
  const title = textField(formData, 'title', 200)
  const date = dateField(formData, 'date')
  if (!title || !date) redirect('/plan?error=' + encodeURIComponent('Add a title and a date.'))
  const time = String(formData.get('time') ?? '')
  const kind = KINDS.includes(formData.get('kind') as TaskKind) ? (formData.get('kind') as TaskKind) : 'todo'
  const whoRaw = String(formData.get('who') ?? 'me')
  const child = children.find((c) => c.id === whoRaw)
  await supabase.from('tasks').insert({
    user_id: user.id,
    title,
    date,
    time: /^\d{2}:\d{2}$/.test(time) ? time : null,
    kind,
    who: child ? 'child' : whoRaw === 'family' ? 'family' : 'me',
    child_id: child?.id ?? null,
  })
  revalidatePath('/plan')
  revalidatePath('/dashboard')
}

export async function toggleTask(id: string, done: boolean) {
  const { supabase } = await loadMe()
  await supabase.from('tasks').update({ done }).eq('id', id)
  revalidatePath('/plan')
  revalidatePath('/dashboard')
}

export async function deleteTask(id: string) {
  const { supabase } = await loadMe()
  await supabase.from('tasks').delete().eq('id', id)
  revalidatePath('/plan')
  revalidatePath('/dashboard')
}

// ───────── children ─────────
function childFields(formData: FormData) {
  const name = textField(formData, 'name', 60)
  const date = dateField(formData, 'date')
  const status = formData.get('status') === 'expecting' ? 'expecting' : 'born'
  return { name, date, status } as const
}

export async function addChild(formData: FormData) {
  const { supabase, user } = await loadMe()
  const f = childFields(formData)
  if (!f.name || !f.date) redirect('/family?error=' + encodeURIComponent('Add a name and a date.'))
  await supabase.from('children').insert({ user_id: user.id, name: f.name, date: f.date, status: f.status })
  revalidatePath('/family')
  revalidatePath('/dashboard')
}

export async function updateChild(id: string, formData: FormData) {
  const { supabase, profile } = await loadMe()
  const f = childFields(formData)
  if (!f.name || !f.date) redirect('/family?error=' + encodeURIComponent('Add a name and a date.'))
  const { data: before } = await supabase.from('children').select('status').eq('id', id).single()
  await supabase.from('children').update({ name: f.name, date: f.date, status: f.status }).eq('id', id)
  // Baby has arrived: MAMA moves her into the postpartum chapter.
  if (before?.status === 'expecting' && f.status === 'born' && profile.chapter === 'pregnant') {
    await supabase.from('profiles').update({ chapter: 'postpartum', due_date: null }).eq('id', profile.id)
  }
  revalidatePath('/family')
  revalidatePath('/dashboard')
}

export async function deleteChild(id: string) {
  const { supabase } = await loadMe()
  await supabase.from('children').delete().eq('id', id)
  revalidatePath('/family')
  revalidatePath('/dashboard')
}
