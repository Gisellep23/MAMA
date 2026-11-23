// Pure date and life-stage logic. No imports, so it runs in Node tests and in Next.js alike.
// Dates are 'YYYY-MM-DD' strings, handled in UTC so daylight-saving changes never shift a day.

const DAY = 86_400_000

export function parseDay(d: string): number {
  const [y, m, dd] = d.split('-').map(Number)
  return Date.UTC(y, m - 1, dd)
}
export function fmtDay(t: number): string {
  return new Date(t).toISOString().slice(0, 10)
}
export function addDays(d: string, n: number): string {
  return fmtDay(parseDay(d) + n * DAY)
}
export function diffDays(a: string, b: string): number {
  return Math.round((parseDay(b) - parseDay(a)) / DAY)
}

/** Today's date where the user lives. */
export function todayIn(timeZone: string, now: Date = new Date()): string {
  try {
    return new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
  } catch {
    return now.toISOString().slice(0, 10)
  }
}

export function prettyDay(d: string): string {
  return new Date(parseDay(d)).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric', timeZone: 'UTC' })
}

// ───────────── children ─────────────

export type StageKey =
  | 'pregnancy' | 'newborn' | 'infant' | 'baby' | 'toddler' | 'preschool' | 'school' | 'teen' | 'grown'

export const STAGES: Record<StageKey, { name: string; line: string; focus: string[] }> = {
  pregnancy: { name: 'Pregnancy', line: 'Getting ready to meet you.', focus: ['Ask your provider about the Tdap vaccine, recommended between weeks 27 and 36 of each pregnancy.', 'Choose a pediatrician before your due date.', 'Pack your hospital bag by about week 36.'] },
  newborn: { name: 'Newborn', line: 'The fourth trimester.', focus: ['Feeding 8 to 12 times in 24 hours is normal right now.', 'Back to sleep, every sleep, on a firm, flat, bare surface.', 'Short bursts of tummy time while baby is awake and watched.'] },
  infant: { name: 'Baby', line: 'Smiles, rolls and sleep shifts.', focus: ['Sleep often shifts around 4 months. It is a phase, not a setback.', 'Rolling is coming: never leave baby alone on a raised surface.', 'Start watching for signs of readiness for solids as 6 months nears.'] },
  baby: { name: 'Baby', line: 'Tasting, crawling, exploring.', focus: ['Offer iron-rich foods as solids get going.', 'Babyproof for crawling: anchor furniture, cover outlets, gate stairs.', 'Separation anxiety often peaks. Short, warm goodbyes help.'] },
  toddler: { name: 'Toddler', line: 'Big feelings, big milestones.', focus: ['Name big feelings together; tantrums are developmentally normal.', 'Read together every day, even for five minutes.', 'Predictable routines prevent many meltdowns.'] },
  preschool: { name: 'Preschooler', line: 'Questions about everything.', focus: ['Play is how preschoolers learn: blocks, pretend play, time outdoors.', 'Practise school-ready skills like dressing and taking turns.', 'Most 3- to 5-year-olds need 10 to 13 hours of sleep, naps included.'] },
  school: { name: 'School age', line: 'Routines, friends and homework.', focus: ['Most children 6 to 12 need 9 to 12 hours of sleep a night.', 'A picture checklist by the door cuts down on morning reminders.', 'Connect with teachers early, before small issues grow.'] },
  teen: { name: 'Teenager', line: 'Independence, with you close by.', focus: ['Teens need 8 to 10 hours of sleep; phones charging outside the bedroom helps.', 'Car rides and late snacks are prime talking time. Listen more than you advise.', 'Agree a family media plan together.'] },
  grown: { name: 'Grown up', line: 'Still your baby.', focus: ['Your relationship is changing, not ending.', 'Make time for your own friendships and interests.', 'Your experience is gold for newer moms.'] },
}

export type ChildLike = { name: string; status: 'born' | 'expecting'; date: string }

export function childStage(c: ChildLike, today: string) {
  if (c.status === 'expecting') {
    const p = pregnancy(c.date, today)
    return { key: 'pregnancy' as StageKey, age: `Week ${p.weeks}`, months: -1, sub: `Due ${prettyDay(c.date)}` }
  }
  const days = Math.max(0, diffDays(c.date, today))
  const w = Math.floor(days / 7)
  const m = Math.floor(days / 30.44)
  const y = Math.floor(days / 365.25)
  const age = days < 14 ? `${days} day${days === 1 ? '' : 's'}` : w < 13 ? `${w} weeks` : m < 24 ? `${m} months` : `${y} years`
  const key: StageKey =
    w < 13 ? 'newborn' : w < 27 ? 'infant' : w < 53 ? 'baby' : y < 3 ? 'toddler' : y < 5 ? 'preschool' : y < 13 ? 'school' : y < 19 ? 'teen' : 'grown'
  return { key, age, months: m, sub: '' }
}

// ───────────── cycle ─────────────

/**
 * Calendar-method estimates from the last period start and average cycle length.
 * Ovulation is estimated 14 days before the next period; the fertile window is the
 * 5 days before ovulation plus ovulation day and the day after. Estimates only:
 * never a form of contraception.
 */
export function cycleEstimate(lastStart: string, cycleLength: number, today: string) {
  const len = Math.min(60, Math.max(15, Math.round(cycleLength || 28)))
  const day = diffDays(lastStart, today) + 1
  const next = addDays(lastStart, len)
  const ovulation = addDays(next, -14)
  return {
    day,
    length: len,
    next,
    ovulation,
    fertileStart: addDays(ovulation, -5),
    fertileEnd: addDays(ovulation, 1),
    daysToNext: diffDays(today, next),
    lateBy: today > next ? diffDays(next, today) : 0,
    inFertileWindow: today >= addDays(ovulation, -5) && today <= addDays(ovulation, 1),
  }
}

// ───────────── pregnancy ─────────────

const SIZES: [number, string, string][] = [
  [5, 'a sesame seed', 'The neural tube, which becomes the brain and spinal cord, is forming.'],
  [7, 'a blueberry', 'The heart has started beating, and tiny buds for arms and legs appear.'],
  [9, 'a grape', "Fingers and toes are forming. Baby is moving, though you can't feel it yet."],
  [11, 'a fig', 'The main organs have formed, and from around now baby is called a fetus.'],
  [13, 'a lemon', 'Reflexes are developing, and baby can make sucking movements.'],
  [16, 'an avocado', 'Facial muscles are working, so baby can make expressions.'],
  [19, 'a mango', 'Many people feel the first flutters of movement between about 16 and 22 weeks.'],
  [22, 'a papaya', 'Hearing is developing, and baby may start responding to sounds.'],
  [27, 'a cauliflower', 'The lungs are developing, and baby is settling into sleep and wake cycles.'],
  [31, 'a coconut', "Baby's eyes can open, and weight gain picks up."],
  [35, 'a honeydew melon', 'Baby is adding fat; many turn head-down by around 36 weeks.'],
  [38, 'a winter melon', 'From 37 weeks baby is early term, and organs are maturing for life outside.'],
  [45, 'a small watermelon', 'Full term is 39 to 40 weeks. Baby could arrive any day.'],
]

/** Gestational age from the due date (due date = 40 weeks + 0 days). */
export function pregnancy(due: string, today: string) {
  const elapsed = Math.max(0, 280 - diffDays(today, due))
  const weeks = Math.floor(elapsed / 7)
  const size = SIZES.find((s) => weeks <= s[0]) ?? SIZES[SIZES.length - 1]
  return {
    weeks,
    days: elapsed % 7,
    trimester: weeks < 14 ? 1 : weeks < 28 ? 2 : 3,
    daysLeft: Math.max(0, diffDays(today, due)),
    progress: Math.min(1, elapsed / 280),
    size: size[1],
    note: size[2],
  }
}

export function postpartumWeek(birth: string, today: string): number {
  return Math.floor(Math.max(0, diffDays(birth, today)) / 7) + 1
}

/** One-line description of where she is, for the dashboard and for MAMA AI. */
export function chapterSummary(
  p: { chapter: string; last_period_start: string | null; cycle_length: number; due_date: string | null },
  kids: ChildLike[],
  today: string,
): string {
  if (p.chapter === 'pregnant') {
    const due = p.due_date ?? kids.find((k) => k.status === 'expecting')?.date
    if (!due) return 'pregnant (due date not set)'
    const g = pregnancy(due, today)
    return `pregnant, ${g.weeks} weeks ${g.days} days, due ${prettyDay(due)}, trimester ${g.trimester}`
  }
  if (p.chapter === 'postpartum') {
    const born = kids.filter((k) => k.status === 'born').sort((a, b) => b.date.localeCompare(a.date))[0]
    return born ? `postpartum, week ${postpartumWeek(born.date, today)} since ${born.name} was born` : 'postpartum'
  }
  const base = p.chapter === 'ttc' ? 'trying to conceive' : 'tracking her menstrual cycle'
  if (!p.last_period_start) return `${base}; last period not logged`
  const c = cycleEstimate(p.last_period_start, p.cycle_length, today)
  return `${base}; cycle day ${c.day} of about ${c.length}, estimated next period ${prettyDay(c.next)}${
    c.lateBy ? ` (${c.lateBy} days later than estimated)` : ''
  }, estimated fertile window ${prettyDay(c.fertileStart)} to ${prettyDay(c.fertileEnd)}`
}
