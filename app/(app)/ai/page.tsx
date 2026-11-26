import { loadMe } from '@/lib/data'
import { AI_CONTEXT_LABELS, type AiContext } from '@/lib/types'
import { clearConversation, saveAiSettings } from '../settings/actions'
import { Chat } from './Chat'

export const metadata = { title: 'MAMA AI' }

export default async function AiPage({ searchParams }: { searchParams: Promise<{ q?: string; saved?: string }> }) {
  const { supabase, user, profile, children } = await loadMe()
  const { q, saved } = await searchParams
  const { data } = await supabase
    .from('ai_messages')
    .select('id,role,content')
    .eq('user_id', user.id)
    .order('created_at', { ascending: false })
    .limit(40)
  const history = ((data ?? []) as { id: string; role: string; content: string }[]).reverse().map((m) => ({ id: m.id as string, role: m.role as 'user' | 'assistant', content: m.content as string }))

  const baby = children.filter((c) => c.status === 'born').sort((a, b) => b.date.localeCompare(a.date))[0]
  const chapterAsk: Record<string, string> = {
    cycle: 'Explain the phases of my cycle and how they might affect my energy.',
    ttc: 'What should I focus on during my fertile window?',
    pregnant: 'Help me prepare questions for my next prenatal visit.',
    postpartum: 'Help me prepare questions for my postpartum visit.',
  }
  const quick: [string, string][] = [
    ['Plan my week', 'Look at my upcoming plan and make a simple, realistic plan for this week, day by day.'],
    ['Organize my to-dos', 'Organize my open tasks into today, this week and can-wait, and suggest anything I could hand off.'],
    ['Prep for an appointment', chapterAsk[profile.chapter]],
    ...(baby ? ([['Activities for ' + baby.name, `Suggest a few age-appropriate activities for ${baby.name} this week.`]] as [string, string][]) : []),
    ['Plan dinners', 'Plan 7 easy dinners for this week that fit our food preferences, with one combined grocery list.'],
  ]

  return (
    <>
      <div className="ptitle">
        <div>
          <h1>MAMA AI</h1>
          <p>Hey mama, let&apos;s figure this out together. Plans, organization, general health explanations and questions for your care team.</p>
        </div>
        {history.length > 0 && (
          <form action={clearConversation}>
            <button className="btn ghost sm">Clear conversation</button>
          </form>
        )}
      </div>
      <div className="aigrid">
        <Chat initial={history} firstName={profile.first_name} quick={quick} initialQuestion={q?.slice(0, 2000)} />
        <form className="card" action={saveAiSettings}>
          <h2>What MAMA AI can see</h2>
          <p className="note" style={{ margin: '6px 0 10px' }}>Optional context. Switch any of it off and MAMA AI won&apos;t use it.</p>
          {saved && <p className="ok" role="status">Saved.</p>}
          {(Object.keys(AI_CONTEXT_LABELS) as (keyof AiContext)[]).map((k) => (
            <label className="tog" key={k}>
              <input type="checkbox" name={k} defaultChecked={profile.ai_context[k]} />
              {AI_CONTEXT_LABELS[k]}
            </label>
          ))}
          <label htmlFor="food_preferences">Food preferences</label>
          <textarea id="food_preferences" name="food_preferences" defaultValue={profile.food_preferences} maxLength={1000} placeholder="Allergies, dislikes, cultural or religious needs, budget, time" />
          <button className="btn sm" style={{ marginTop: 12 }}>Save</button>
          <div className="support" style={{ marginTop: 16 }}>
            <p><b>Education, not diagnosis.</b></p>
            <p className="note" style={{ margin: 0 }}>
              MAMA AI explains general health information and helps you prepare for appointments. It never diagnoses. For health worries, talk to your provider. In an emergency, call 911.
            </p>
          </div>
        </form>
      </div>
    </>
  )
}
