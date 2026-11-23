'use client'

import { useEffect, useRef, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Icon } from '@/components/Icon'
import { SupportLines } from '@/components/SupportLines'
import { CRISIS_PATTERN } from '@/lib/ai/crisis'

type Msg = { id: string; role: 'user' | 'assistant'; content: string; crisis?: boolean }

export function Chat({
  initial,
  firstName,
  quick,
  initialQuestion,
}: {
  initial: Msg[]
  firstName: string | null
  quick: [string, string][]
  initialQuestion?: string
}) {
  const [msgs, setMsgs] = useState<Msg[]>(initial)
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const endRef = useRef<HTMLDivElement>(null)
  const sentInitial = useRef(false)
  const router = useRouter()

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'nearest' })
  }, [msgs])

  async function send(text: string) {
    const q = text.trim()
    if (!q || busy) return
    setBusy(true)
    setError(null)
    setInput('')
    const uid = crypto.randomUUID()
    const aid = crypto.randomUUID()
    setMsgs((m) => [...m, { id: uid, role: 'user', content: q, crisis: CRISIS_PATTERN.test(q) }, { id: aid, role: 'assistant', content: '' }])
    try {
      const res = await fetch('/api/ai', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ message: q }) })
      if (!res.ok || !res.body) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'MAMA AI could not answer just now.')
      }
      const reader = res.body.getReader()
      const decoder = new TextDecoder()
      let full = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        full += decoder.decode(value, { stream: true })
        setMsgs((m) => m.map((x) => (x.id === aid ? { ...x, content: full } : x)))
      }
    } catch (e) {
      setMsgs((m) => m.filter((x) => x.id !== aid))
      setError(e instanceof Error ? e.message : 'Something went wrong.')
    } finally {
      setBusy(false)
    }
  }

  // A question typed on the dashboard arrives as ?q=… — send it once, then clean the URL.
  useEffect(() => {
    if (initialQuestion && !sentInitial.current) {
      sentInitial.current = true
      router.replace('/ai')
      void send(initialQuestion)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialQuestion])

  async function copy(text: string, btn: HTMLButtonElement) {
    try {
      await navigator.clipboard.writeText(text)
      btn.textContent = 'Copied'
    } catch {
      btn.textContent = 'Select the text to copy'
    }
  }

  return (
    <div className="card">
      <div className="chat" aria-live="polite">
        {msgs.length === 0 && (
          <div className="msg ai">
            Hi{firstName ? ` ${firstName}` : ''}. I&apos;m here for the 3am questions, the week&apos;s plan, the &ldquo;is this normal?&rdquo; moments, and getting ready for appointments. What&apos;s on your mind?
          </div>
        )}
        {msgs.map((m) =>
          m.role === 'user' ? (
            <div key={m.id} style={{ display: 'contents' }}>
              <div className="msg me">{m.content}</div>
              {m.crisis && <SupportLines />}
            </div>
          ) : (
            <div key={m.id} style={{ display: 'contents' }}>
              <div className="msg ai">{m.content || 'Thinking…'}</div>
              {m.content && (
                <div className="mfoot">
                  <button type="button" onClick={(e) => copy(m.content, e.currentTarget)}>Copy</button>
                  <span>General education, not medical advice or a diagnosis.</span>
                </div>
              )}
            </div>
          ),
        )}
        <div ref={endRef} />
      </div>
      {error && <p className="error" role="alert">{error}</p>}
      <form
        className="askf"
        style={{ marginTop: 16 }}
        onSubmit={(e) => {
          e.preventDefault()
          void send(input)
        }}
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={msgs.length ? 'Ask a follow-up…' : 'Ask me anything…'}
          aria-label="Message MAMA AI"
          autoComplete="off"
          maxLength={2000}
          disabled={busy}
        />
        <button className="round" aria-label="Send" disabled={busy || !input.trim()}>
          <Icon name="send" />
        </button>
      </form>
      <div className="chips" style={{ marginTop: 12 }}>
        {quick.map(([label, q]) => (
          <button key={label} type="button" className="chip" disabled={busy} onClick={() => send(q)}>
            {label}
          </button>
        ))}
      </div>
    </div>
  )
}
