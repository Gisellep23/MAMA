import OpenAI from 'openai'
import { NextResponse, type NextRequest } from 'next/server'
import { getUser } from '@/lib/supabase/server'
import { todayIn } from '@/lib/chapters'
import { buildContext, systemPrompt } from '@/lib/ai/prompt'
import type { AiContext, Child, Profile, Task } from '@/lib/types'

const DEFAULT_CTX: AiContext = { chapter: true, children: true, tasks: true, food: true, mood: true }

export const runtime = 'nodejs'
export const maxDuration = 60

const HISTORY = 20 // past messages sent back to the model
const MAX_LEN = 2000

export async function POST(request: NextRequest) {
  const { supabase, user } = await getUser()
  if (!user) return NextResponse.json({ error: 'Not signed in' }, { status: 401 })

  let message = ''
  try {
    const body = await request.json()
    message = String(body?.message ?? '').trim().slice(0, MAX_LEN)
  } catch {}
  if (!message) return NextResponse.json({ error: 'Empty message' }, { status: 400 })
  if (!process.env.OPENAI_API_KEY) return NextResponse.json({ error: 'MAMA AI is not configured yet.' }, { status: 503 })

  const { data: profile } = await supabase.from('profiles').select('*').eq('id', user.id).single<Profile>()
  if (!profile) return NextResponse.json({ error: 'Profile not found' }, { status: 404 })
  profile.ai_context = { ...DEFAULT_CTX, ...((profile.ai_context ?? {}) as Partial<AiContext>) }
  const today = todayIn(profile.timezone || 'America/New_York')

  // MAMA Free has a daily message limit; Plus and Family do not.
  if (profile.plan === 'free') {
    const limit = Number(process.env.AI_DAILY_LIMIT_FREE ?? 20)
    const since = new Date(Date.now() - 24 * 3600 * 1000).toISOString()
    const { count } = await supabase
      .from('ai_messages')
      .select('id', { count: 'exact', head: true })
      .eq('user_id', user.id)
      .eq('role', 'user')
      .gte('created_at', since)
    if ((count ?? 0) >= limit) {
      return NextResponse.json(
        { error: `You've reached today's ${limit} messages on MAMA Free. Safety information and support lines are always available.` },
        { status: 429 },
      )
    }
  }

  const [{ data: children }, { data: tasks }, { data: moods }, { data: history }] = await Promise.all([
    supabase.from('children').select('id,name,status,date').eq('user_id', user.id).order('date'),
    supabase.from('tasks').select('*').eq('user_id', user.id).eq('done', false).gte('date', today).order('date').limit(12),
    supabase.from('mood_checkins').select('day,mood').eq('user_id', user.id).order('day', { ascending: false }).limit(7),
    supabase.from('ai_messages').select('role,content').eq('user_id', user.id).order('created_at', { ascending: false }).limit(HISTORY),
  ])

  const context = buildContext({
    profile,
    children: (children ?? []) as Child[],
    tasks: (tasks ?? []) as Task[],
    recentMoods: (moods ?? []).reverse(),
    today,
  })

  const { error: saveErr } = await supabase.from('ai_messages').insert({ user_id: user.id, role: 'user', content: message })
  if (saveErr) return NextResponse.json({ error: 'Could not save your message.' }, { status: 500 })

  const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY })
  let stream: AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>
  try {
    stream = await openai.chat.completions.create({
      model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
      stream: true,
      max_completion_tokens: 1200,
      messages: [
        { role: 'system', content: systemPrompt(profile.first_name, today, context) },
        ...((history ?? []).reverse() as { role: 'user' | 'assistant'; content: string }[]),
        { role: 'user', content: message },
      ],
    })
  } catch (e) {
    console.error('MAMA AI request failed', e)
    return NextResponse.json({ error: 'MAMA AI could not answer just now. Please try again.' }, { status: 502 })
  }

  const encoder = new TextEncoder()
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      let full = ''
      try {
        for await (const chunk of stream) {
          const text = chunk.choices[0]?.delta?.content ?? ''
          if (text) {
            full += text
            controller.enqueue(encoder.encode(text))
          }
        }
      } catch (e) {
        console.error('MAMA AI stream failed', e)
        const note = full ? '\n\n(The answer was cut short. Please ask again.)' : 'Sorry, I could not answer just now. Please try again.'
        full += note
        controller.enqueue(encoder.encode(note))
      }
      if (full) await supabase.from('ai_messages').insert({ user_id: user.id, role: 'assistant', content: full })
      controller.close()
    },
  })

  return new Response(body, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8', 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' },
  })
}
