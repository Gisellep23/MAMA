'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Icon, Logo, type IconName } from './Icon'

const TABS: [string, string, IconName][] = [
  ['/dashboard', 'Home', 'home'],
  ['/ai', 'MAMA AI', 'ai'],
  ['/family', 'Family', 'kids'],
  ['/plan', 'Plan', 'plan'],
  ['/settings', 'Settings', 'gear'],
]

export function AppNav({ initial }: { initial: string }) {
  const path = usePathname()
  const active = (href: string) => path === href || path.startsWith(href + '/')
  return (
    <>
      <header className="bar">
        <Link className="logo" href="/dashboard" aria-label="MAMA home">
          <Logo />
          MAMA
        </Link>
        <nav className="toplinks app" aria-label="Sections">
          {TABS.map(([href, label]) => (
            <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}>
              {label}
            </Link>
          ))}
        </nav>
        <Link className="me" href="/settings" aria-label="Your profile and settings">
          {initial}
        </Link>
      </header>
      <nav className="tabs" aria-label="Sections">
        {TABS.map(([href, label, icon]) => (
          <Link key={href} href={href} aria-current={active(href) ? 'page' : undefined}>
            <Icon name={icon} />
            {label}
          </Link>
        ))}
      </nav>
    </>
  )
}
