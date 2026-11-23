/** Crisis and support lines. Always free, never behind a paywall. */
export function SupportLines({ compact = false }: { compact?: boolean }) {
  return (
    <div className="support" role="note">
      {!compact && <p><b>You don&apos;t have to carry this alone.</b></p>}
      <p>
        <b>National Maternal Mental Health Hotline</b>
        <br />
        US, free, 24/7, call or text <b>1-833-852-6262</b>
      </p>
      <p>
        <b>988 Suicide &amp; Crisis Lifeline</b>
        <br />
        Call or text <b>988</b>
      </p>
      <p className="note" style={{ margin: 0 }}>Also tell your OB, midwife or doctor. In an emergency, call 911.</p>
    </div>
  )
}
