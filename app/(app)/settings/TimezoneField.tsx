'use client'

import { useEffect, useState } from 'react'

/** Keeps the saved time zone, and offers the device's zone when it differs (e.g. after travel). */
export function TimezoneField({ saved }: { saved: string }) {
  const [device, setDevice] = useState<string | null>(null)
  const [value, setValue] = useState(saved)
  useEffect(() => {
    try {
      setDevice(Intl.DateTimeFormat().resolvedOptions().timeZone)
    } catch {}
  }, [])
  return (
    <>
      <label htmlFor="timezone">Time zone</label>
      <input id="timezone" name="timezone" value={value} onChange={(e) => setValue(e.target.value)} maxLength={64} />
      {device && device !== value && (
        <button type="button" className="btn ghost sm" style={{ marginTop: 8 }} onClick={() => setValue(device)}>
          Use this device&apos;s time zone ({device})
        </button>
      )}
    </>
  )
}
