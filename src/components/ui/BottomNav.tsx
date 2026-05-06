'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
 { href: '/realm', label: 'Realm', icon: '🏰' },
 { href: '/pixel-wall', label: 'Wall', icon: '🎨' },
 { href: '/leaderboard', label: 'Ranks', icon: '🏆' },
 { href: '/profile', label: 'Profile',icon: '⚔️' },
]

export default function BottomNav() {
 const path = usePathname()
 return (
 <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#0d1117]/95 backdrop-blur-md border-t border-white/5 flex z-50">
 {NAV.map(({ href, label, icon }) => (
 <Link
 key={href}
 href={href}
 className={`flex-1 flex flex-col items-center justify-center py-2.5 gap-0.5 text-xs transition-colors
 ${path.startsWith(href) ? 'text-white' : 'text-white/40'}`}
 >
 <span className="text-lg leading-none">{icon}</span>
 {label}
 </Link>
 ))}
 </nav>
 )
}
