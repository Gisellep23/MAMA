export type Chapter = 'cycle' | 'ttc' | 'pregnant' | 'postpartum'
export type Mood = 'Good' | 'Okay' | 'Tired' | 'Overwhelmed' | 'Low'
export type TaskKind = 'appt' | 'school' | 'todo' | 'family' | 'self'

export type AiContext = {
  chapter: boolean
  children: boolean
  tasks: boolean
  food: boolean
  mood: boolean
}

export type Profile = {
  id: string
  first_name: string | null
  chapter: Chapter
  last_period_start: string | null
  cycle_length: number
  due_date: string | null
  timezone: string
  food_preferences: string
  ai_context: AiContext
  plan: 'free' | 'plus' | 'family'
  onboarded_at: string | null
}

export type Child = {
  id: string
  name: string
  status: 'born' | 'expecting'
  date: string
}

export type Task = {
  id: string
  title: string
  date: string
  time: string | null
  kind: TaskKind
  who: 'me' | 'family' | 'child'
  child_id: string | null
  done: boolean
}

export const CHAPTERS: Record<Chapter, string> = {
  cycle: 'Cycle',
  ttc: 'Trying to conceive',
  pregnant: 'Pregnancy',
  postpartum: 'Postpartum',
}

export const MOODS: Mood[] = ['Good', 'Okay', 'Tired', 'Overwhelmed', 'Low']

export const KINDS: Record<TaskKind, { label: string; color: string }> = {
  appt: { label: 'Appointment', color: '#ad8b84' },
  school: { label: 'School', color: '#c9a35a' },
  todo: { label: 'To-do', color: '#8d7a96' },
  family: { label: 'Family', color: '#6f8fa8' },
  self: { label: 'Self-care', color: '#a6a893' },
}

export const AI_CONTEXT_LABELS: Record<keyof AiContext, string> = {
  chapter: 'My health chapter',
  children: "My children's ages",
  tasks: 'Appointments and tasks',
  food: 'Food preferences',
  mood: 'My mood check-ins',
}
