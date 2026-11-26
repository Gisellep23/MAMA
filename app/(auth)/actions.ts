'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'

const site = () => process.env.NEXT_PUBLIC_SITE_URL ?? 'http://localhost:3000'
const back = (path: string, error: string): never => redirect(`${path}?error=${encodeURIComponent(error)}`)

export async function signUp(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  if (!email || password.length < 8) back('/signup', 'Use a valid email and a password of at least 8 characters.')
  if (formData.get('consent') !== 'on') back('/signup', 'Please agree to the privacy terms to continue.')

  const supabase = await createClient()
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { emailRedirectTo: `${site()}/auth/confirm?next=/onboarding` },
  })
  if (error) back('/signup', error.message)
  // If email confirmation is switched off in Supabase, the user is signed in straight away.
  if (data.session) redirect('/onboarding')
  redirect('/signup/check-email')
}

export async function signIn(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  const password = String(formData.get('password') ?? '')
  const supabase = await createClient()
  const { error } = await supabase.auth.signInWithPassword({ email, password })
  if (error) back('/login', 'That email and password did not match. Try again or reset your password.')
  redirect('/dashboard')
}

export async function requestReset(formData: FormData) {
  const email = String(formData.get('email') ?? '').trim()
  if (email) {
    const supabase = await createClient()
    await supabase.auth.resetPasswordForEmail(email, { redirectTo: `${site()}/auth/confirm?next=/reset` })
  }
  // Same message whether or not the account exists, so emails can't be probed.
  redirect('/forgot?sent=1')
}

export async function setNewPassword(formData: FormData) {
  const password = String(formData.get('password') ?? '')
  if (password.length < 8) back('/reset', 'Use at least 8 characters.')
  const supabase = await createClient()
  const { error } = await supabase.auth.updateUser({ password })
  if (error) back('/reset', error.message)
  redirect('/dashboard')
}
