import { PublicHeader } from '@/components/PublicHeader'
import { SupportLines } from '@/components/SupportLines'

export const metadata = { title: 'Support' }

export default function Support() {
  return (
    <>
      <PublicHeader />
      <main>
        <article className="prose">
          <div className="ptitle"><h1>You are not alone</h1></div>
          <p>Pregnancy, postpartum and parenting can be heavy. Help is real and it works.</p>
          <SupportLines />
          <p>In an emergency, call <b>911</b>.</p>
        </article>
      </main>
    </>
  )
}
