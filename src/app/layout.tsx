import type { Metadata } from 'next'
import { Inter } from 'next/font/google'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
 title: 'Git Realm - Build Your Kingdom with GitHub',
 description: 'A GitHub-powered game where your commit history builds a living RPG kingdom and community pixel walls.',
 keywords: ['github', 'rpg', 'game', 'commits', 'kingdom', 'nextjs'],
 authors: [{ name: 'Git Realm Team' }],
 openGraph: {
 type: 'website',
 locale: 'en_US',
 siteName: 'Git Realm',
 },
}

export default function RootLayout({
 children,
}: {
 children: React.ReactNode
}) {
 return (
 <html lang="en">
 <head>
 <link rel="icon" href="/favicon.svg" sizes="any" />
 </head>
 <body className={inter.className}>{children}</body>
 </html>
 )
}
