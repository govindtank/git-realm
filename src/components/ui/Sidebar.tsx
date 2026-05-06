'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'

const NAV = [
 { href: '/realm', label: 'My Realm', icon: '🏰' },
 { href: '/pixel-wall', label: 'Pixel Wall', icon: '🎨' },
 { href: '/leaderboard', label: 'Leaderboard', icon: '🏆' },
 { href: '/profile', label: 'Profile', icon: '⚔️' },
]

export default function Sidebar() {
 const path = usePathname()
 return (
 <nav className="hidden md:flex flex-col w-52 min-h-screen bg-[#0d1117] border-r border-white/5 p-4 gap-1">
 <p className="text-white font-medium text-base mb-6 px-3">Git Realm</p>
 {NAV.map(({ href, label, icon }) => (
 <Link
 key={href}
 href={href}
 className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors
 ${path.startsWith(href)
 ? 'bg-white/10 text-white'
 : 'text-white/50 hover:text-white/80 hover:bg-white/5'
 }`}
 >
 <span>{icon}</span>
 {label}
 </Link>
 ))}
 </nav>
 )
}
