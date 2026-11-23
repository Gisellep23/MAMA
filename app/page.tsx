import Link from 'next/link'
import { PublicHeader } from '@/components/PublicHeader'
import { Icon } from '@/components/Icon'
import { getUser } from '@/lib/supabase/server'

const CHAPTERS: [string, string][] = [
  ['Cycle', 'Period predictions, fertile window estimates, symptoms, mood and energy.'],
  ['Trying to conceive', 'Fertility calendar, ovulation tests, BBT charts and guidance on when to seek help.'],
  ['Pregnancy', 'Week-by-week development, appointments, kick counter, contraction timer and birth plan.'],
  ['Newborn', 'Feeding, sleep and diapers, plus your own postpartum recovery.'],
  ['Baby', 'Growth, milestones, solids, sleep routines and first words.'],
  ['Toddler', 'Routines, meals, potty training, language and big feelings.'],
  ['Childhood & teens', 'School calendars, activities, meals and staying connected.'],
  ['You, always', 'Your own health, movement and wellbeing in every chapter.'],
]

const PLANS = [
  { name: 'MAMA Free', price: '$0', per: '', cta: 'Start free', feat: false, items: ['Basic personalized dashboard', 'Basic cycle and baby tracking', 'Limited MAMA AI', 'Basic planning tools'] },
  { name: 'MAMA Plus', price: '$6.99', per: '/month', cta: 'Start with Plus', feat: true, items: ['Everything in Free', 'Expanded MAMA AI', 'Advanced tracking and personalized insights', 'Advanced planning tools', 'More wellness features'] },
  { name: 'MAMA Family', price: '$11.99', per: '/month', cta: 'Start with Family', feat: false, items: ['Everything in Plus', 'Shared family accounts', 'Multiple child profiles', 'Shared calendars', 'Family organization tools'] },
]

export default async function Home() {
  const { user } = await getUser()
  return (
    <>
      <PublicHeader signedIn={!!user} />
      <main className="pub">
        <div className="hero">
          <div>
            <p className="eyebrow">Women&apos;s health &amp; motherhood</p>
            <h1>
              One platform.<em>Every chapter.</em>
            </h1>
            <p className="lead">
              From your cycle to trying to conceive, pregnancy, postpartum and raising your family: MAMA grows with you, so you never have to start over.
            </p>
            <Link className="btn" href={user ? '/dashboard' : '/signup'}>
              {user ? 'Open MAMA' : 'Create your free account'}
            </Link>
          </div>
          <div className="card">
            <span className="pill"><Icon name="home" /> Your day, at a glance</span>
            <h2 style={{ margin: '12px 0 4px' }}>Good morning, Grace</h2>
            <p className="note" style={{ margin: '0 0 6px' }}>28 weeks, 4 days · Mila is 2 · Example</p>
            <div className="callout">
              <Icon name="star" />
              <span><b>Baby is about the size of a coconut.</b> Baby&apos;s eyes can open, and weight gain picks up.</span>
            </div>
            <div className="up" style={{ marginTop: 10 }}>
              <div className="ci"><Icon name="plan" /></div>
              <div><b>Glucose screening test</b><small>Wed · 9:00 AM</small></div>
            </div>
            <div className="up">
              <div className="ci"><Icon name="list" /></div>
              <div><b>Hospital bag</b><small>4 of 12 packed</small></div>
            </div>
          </div>
        </div>

        <section id="ai">
          <div className="split">
            <div>
              <h2 className="h2">Meet MAMA AI, your personal assistant</h2>
              <p className="sub">
                Not a general chatbot. With your permission, MAMA AI understands your chapter, your children&apos;s ages, appointments, tasks, food preferences and how you&apos;ve been feeling.
              </p>
              <ul className="ticks">
                <li>Explains cycles, fertility and pregnancy in plain language</li>
                <li>Creates plans, checklists and reminders</li>
                <li>Organizes family schedules, meals and routines</li>
                <li>Helps you prepare questions for your doctor or midwife</li>
              </ul>
              <p className="note">Educational, never diagnostic. Safety boundaries and referrals to professionals are built in.</p>
            </div>
            <div className="card">
              <p className="note" style={{ margin: '0 0 8px' }}>Example conversation</p>
              <div className="chat">
                <div className="msg me">My glucose test is Wednesday. What should I ask?</div>
                <div className="msg ai">
                  {`Good thinking to prepare. A few questions to bring:
- Do I need to fast beforehand, and for how long?
- How long will the test take, and can I bring a snack for after?
- When will I get results, and what happens next if they're high?`}
                </div>
                <div className="mfoot"><span>General education, not medical advice or a diagnosis.</span></div>
              </div>
            </div>
          </div>
        </section>

        <section id="chapters">
          <h2 className="h2">Every chapter, one account</h2>
          <p className="sub">MAMA changes its dashboard, tools and guidance to match where you are. Add a pregnancy, add a child, switch chapters: your history comes with you.</p>
          <div className="stages">
            {CHAPTERS.map(([n, d], i) => (
              <div className="card" key={n}>
                <span className="stg">Chapter {i + 1}</span>
                <b>{n}</b>
                <span className="note" style={{ fontSize: 15 }}>{d}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <div className="dash">
            <div className="card">
              <span className="pill"><Icon name="moon" /> MAMA Health</span>
              <h2 style={{ fontSize: 28, margin: '14px 0 8px' }}>Your health, read for your life stage.</h2>
              <p>Sleep, activity and temperature trends from wearables you choose to connect, with insights that understand pregnancy and postpartum.</p>
            </div>
            <div className="card">
              <span className="pill"><Icon name="grow" /> MAMA MOVE</span>
              <h2 style={{ fontSize: 28, margin: '14px 0 8px' }}>Movement that fits your body now.</h2>
              <p>Walking goals, yoga, strength, pregnancy-appropriate activity, pelvic floor education and a gentle postpartum return.</p>
            </div>
            <div className="card village">
              <h2>Find your village.</h2>
              <p style={{ margin: 0 }}>Fertility, pregnancy, newborn and parenting circles, with mothers around the world.</p>
            </div>
          </div>
        </section>

        <section id="plans">
          <h2 className="h2">Free to start. Grow when you&apos;re ready.</h2>
          <p className="sub">Essential safety information and basic health education never sit behind a paywall.</p>
          <div className="plans">
            {PLANS.map((p) => (
              <div className={`card plan${p.feat ? ' feat' : ''}`} key={p.name}>
                <h2>{p.name}</h2>
                <div className="price">{p.price}<small>{p.per}</small></div>
                <ul className="ticks">{p.items.map((x) => <li key={x}>{x}</li>)}</ul>
                <Link className="btn" href="/signup">{p.cta}</Link>
              </div>
            ))}
          </div>
          <p className="note">Proposed test pricing. Paid plans open after launch; everyone starts on MAMA Free.</p>
        </section>

        <section>
          <div className="cta">
            <h2 className="h2">She should never have to start over.</h2>
            <p style={{ margin: '0 0 20px' }}>MAMA grows with her. Create your free account in under a minute.</p>
            <Link className="btn" href="/signup">Create your free account</Link>
          </div>
        </section>

        <footer className="ft">
          <span className="logo" style={{ fontSize: 22 }}>MAMA</span>
          <nav aria-label="Footer">
            <Link href="/#about">About</Link>
            <Link href="/privacy">Privacy</Link>
            <Link href="/support">Support</Link>
          </nav>
          <span className="note" id="about">One platform. Every chapter.</span>
        </footer>
      </main>
    </>
  )
}
