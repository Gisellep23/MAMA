import Link from 'next/link'
import { Icon } from '@/components/Icon'
import { SupportLines } from '@/components/SupportLines'
import { loadMe } from '@/lib/data'
import { CHAPTERS, KINDS, MOODS, type Child, type Profile, type Task } from '@/lib/types'
import { STAGES, childStage, cycleEstimate, postpartumWeek, pregnancy, prettyDay } from '@/lib/chapters'
import { setMood } from '../actions'

export const metadata = { title: 'Home' }

const REPLY: Record<string, string> = {
  Good: 'Love that. Bank it, and notice what is working.',
  Okay: 'Okay is allowed. Is there one small thing you could hand off today?',
  Tired: 'Of course you are. If anyone offers help this week, say yes, even to 30 minutes.',
}

function fmtTime(t: string | null) {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  return `${((h + 11) % 12) + 1}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`
}

export default async function Dashboard() {
  const { supabase, user, profile, children, today } = await loadMe()
  const [{ data: tasks }, { data: moodRow }] = await Promise.all([
    supabase.from('tasks').select('*').eq('user_id', user.id).eq('done', false).gte('date', today).order('date').order('time', { nullsFirst: false }).limit(5),
    supabase.from('mood_checkins').select('mood').eq('user_id', user.id).eq('day', today).maybeSingle(),
  ])
  const mood = moodRow?.mood as string | undefined
  const leftToday = ((tasks ?? []) as Task[]).filter((t) => t.date === today).length
  const hour = Number(new Intl.DateTimeFormat('en-US', { hour: 'numeric', hourCycle: 'h23', timeZone: profile.timezone }).format(new Date()))
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening'
  const name = profile.first_name || 'Mama'
  const hasKids = children.length > 0
  const childName = (t: Task) => (t.who === 'child' ? children.find((c) => c.id === t.child_id)?.name ?? 'Child' : t.who === 'family' ? 'Family' : 'You')

  return (
    <>
      <section className="hero">
        <div>
          <p className="eyebrow">One platform. Every chapter.</p>
          <h1>
            Hey {hasKids || profile.chapter === 'pregnant' ? 'Mama' : name},<em>you&apos;ve got this.</em>
          </h1>
          <p className="lead">
            {greet}, {name}. You have {leftToday} thing{leftToday === 1 ? '' : 's'} left today. Let&apos;s figure the rest out together.
          </p>
          <Link className="btn" href="/plan">Plan your week <Icon name="send" /></Link>
        </div>
        <form className="card" action="/ai" method="get">
          <span className="pill"><Icon name="ai" /> MAMA AI · your personal assistant</span>
          <h2 style={{ fontSize: 30, margin: '14px 0 16px' }}>How can I help you today?</h2>
          <div className="askf">
            <input name="q" placeholder="Ask me anything…" aria-label="Ask MAMA AI" autoComplete="off" maxLength={2000} />
            <button className="round" aria-label="Ask"><Icon name="send" /></button>
          </div>
          <p className="note" style={{ margin: '10px 0 0' }}>General education, never a diagnosis.</p>
        </form>
      </section>

      <section className="dash">
        <ChapterCard profile={profile} kids={children} today={today} />

        {hasKids && (
          <div className="card">
            <div className="ch"><h2>Your family journey</h2></div>
            {children.map((c) => {
              const s = childStage(c, today)
              const st = STAGES[s.key]
              return (
                <div className="jr" key={c.id}>
                  <div className="av">{c.name[0]?.toUpperCase()}</div>
                  <div>
                    <b>{c.name}</b>
                    <small>{s.age}{s.sub ? ` · ${s.sub}` : ''}</small>
                    <small>{st.line}</small>
                  </div>
                  <span className="stg">{st.name}</span>
                </div>
              )
            })}
            <Link className="btn ghost sm" style={{ marginTop: 10 }} href="/family">Edit family</Link>
          </div>
        )}

        <div className="card">
          <div className="ch"><h2>Coming up</h2><Link className="btn ghost sm" href="/plan">View all</Link></div>
          {(tasks ?? []).length ? (
            (tasks as Task[]).map((t) => (
              <div className="up" key={t.id}>
                <div className="ci" style={{ color: KINDS[t.kind].color }}><Icon name={t.kind === 'self' ? 'heart' : 'plan'} /></div>
                <div>
                  <b>{t.title}</b>
                  <small>
                    {t.date === today ? 'Today' : prettyDay(t.date)}
                    {t.time ? ` · ${fmtTime(t.time)}` : ''} · {childName(t)}
                  </small>
                </div>
              </div>
            ))
          ) : (
            <div className="empty">Nothing coming up. <Link href="/plan">Add something</Link></div>
          )}
        </div>

        <div className="card">
          <h2>How are you, really?</h2>
          <p className="note" style={{ margin: '6px 0 12px' }}>A private check-in, just for you.</p>
          <div className="chips">
            {MOODS.map((m) => (
              <form key={m} action={setMood.bind(null, m)}>
                <button className="chip" aria-pressed={mood === m}>{m}</button>
              </form>
            ))}
          </div>
          {mood && (REPLY[mood] ? <p style={{ margin: '12px 0 0' }}>{REPLY[mood]}</p> : <SupportLines />)}
        </div>

        <div className="card village">
          <h2>You&apos;re not alone.</h2>
          <p style={{ margin: 0 }}>The Mom Village is coming soon: circles of mothers in the same season as you.</p>
        </div>
      </section>
    </>
  )
}

function ChapterCard({ profile, kids, today }: { profile: Profile; kids: Child[]; today: string }) {
  const label = CHAPTERS[profile.chapter]
  let body: React.ReactNode = null

  if (profile.chapter === 'cycle' || profile.chapter === 'ttc') {
    if (!profile.last_period_start) {
      body = <p>Add the start of your last period in <Link href="/settings">Settings</Link> to see estimates.</p>
    } else {
      const c = cycleEstimate(profile.last_period_start, profile.cycle_length, today)
      body = (
        <>
          <div className="kv">
            <div><span className="note">Cycle day</span><div className="big" style={{ fontSize: 44 }}>{c.day}</div></div>
            <div>
              <span className="note">{c.lateBy ? 'Later than estimated' : 'Next period (est.)'}</span>
              <div className="big">{c.lateBy ? `${c.lateBy} days` : c.daysToNext === 0 ? 'Today' : `in ${c.daysToNext} days`}</div>
              <span className="note">{prettyDay(c.next)}</span>
            </div>
          </div>
          <div className={`callout${c.inFertileWindow ? ' sage' : ''}`}>
            <Icon name="star" />
            <span>
              {c.inFertileWindow && <b>You are in your estimated fertile window. </b>}
              Fertile window {prettyDay(c.fertileStart)} – {prettyDay(c.fertileEnd)}.
              {profile.chapter === 'ttc' && <> Test day: {prettyDay(c.next)}.</>}
            </span>
          </div>
          {c.lateBy > 0 && <p className="note">Has a new period started? Update it in <Link href="/settings">Settings</Link>. More than a week late: consider a pregnancy test or check in with your provider.</p>}
          <p className="note" style={{ margin: '10px 0 0' }}>Estimates only: not birth control, and not a diagnosis.</p>
        </>
      )
    }
  } else if (profile.chapter === 'pregnant') {
    const due = profile.due_date ?? kids.find((k) => k.status === 'expecting')?.date
    if (due) {
      const p = pregnancy(due, today)
      body = (
        <>
          <div className="big" style={{ fontSize: 40 }}>{p.weeks} weeks{p.days ? `, ${p.days} day${p.days === 1 ? '' : 's'}` : ''}</div>
          <p style={{ margin: '4px 0 0' }}>Trimester {p.trimester} · due {prettyDay(due)} · {p.daysLeft} days to go</p>
          <div className="bar2"><i style={{ width: `${p.progress * 100}%` }} /></div>
          <div className="callout"><Icon name="star" /><span><b>Baby is about the size of {p.size}.</b> {p.note}</span></div>
          <p className="note" style={{ margin: '8px 0 0' }}>Sizes are approximate; every baby grows at their own pace.</p>
        </>
      )
    } else body = <p>Add your due date in <Link href="/settings">Settings</Link>.</p>
  } else {
    const born = kids.filter((k) => k.status === 'born').sort((a, b) => b.date.localeCompare(a.date))[0]
    body = born ? (
      <>
        <div className="big" style={{ fontSize: 40 }}>Week {postpartumWeek(born.date, today)}</div>
        <p style={{ margin: '4px 0 0' }}>of recovery since {born.name} arrived. Healing takes time, and rest is part of it.</p>
        <p className="note" style={{ margin: '10px 0 0' }}>
          Call your provider for heavy bleeding (soaking a pad in an hour), a fever of 100.4°F or higher, a severe headache or vision changes, or a painful, swollen leg. Call 911 for chest pain or trouble breathing.
        </p>
      </>
    ) : (
      <p>Add your baby in <Link href="/family">Family</Link> to track your recovery.</p>
    )
  }

  return (
    <div className="card">
      <div className="ch"><h2>Your chapter</h2><span className="stg">{label}</span></div>
      {body}
    </div>
  )
}
