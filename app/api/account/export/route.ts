import { NextResponse } from 'next/server'
import { getUser } from '@/lib/supabase/server'

/** Data export: everything stored for the signed-in user, as one JSON file. */
export async function GET() {
  const { supabase, user } = await getUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  const [profile, children, tasks, moods, ai] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('children').select('*').eq('user_id', user.id),
    supabase.from('tasks').select('*').eq('user_id', user.id),
    supabase.from('mood_checkins').select('*').eq('user_id', user.id),
    supabase.from('ai_messages').select('role,content,created_at').eq('user_id', user.id).order('created_at'),
  ])

  const body = JSON.stringify(
    {
      exported_at: new Date().toISOString(),
      account: { id: user.id, email: user.email, created_at: user.created_at },
      profile: profile.data,
      children: children.data,
      tasks: tasks.data,
      mood_checkins: moods.data,
      mama_ai_messages: ai.data,
    },
    null,
    2,
  )
  return new NextResponse(body, {
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Disposition': `attachment; filename="mama-data-${new Date().toISOString().slice(0, 10)}.json"`,
      'Cache-Control': 'no-store',
    },
  })
}
