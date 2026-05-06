import type { Badge } from '@/types/kingdom'

export const ALL_BADGES: Badge[] = [
 {
 id: 'first_commit',
 label: 'First Stone',
 description: 'Made your first commit',
 icon: '🪨',
 },
 {
 id: 'streak_7',
 label: '7-Day Squire',
 description: 'Committed 7 days in a row',
 icon: '⚔️',
 },
 {
 id: 'streak_30',
 label: 'Iron Guard',
 description: 'Committed 30 days in a row',
 icon: '🛡️',
 },
 {
 id: 'streak_100',
 label: 'Legendary Knight',
 description: 'Committed 100 days in a row',
 icon: '👑',
 },
 {
 id: 'multilingual',
 label: 'Polyglot Wizard',
 description: 'Committed in 5 or more languages',
 icon: '🧙',
 },
 {
 id: 'pr_10',
 label: 'Battle-Hardened',
 description: 'Merged 10 pull requests',
 icon: '⚔️',
 },
 {
 id: 'stars_100',
 label: 'Famous Architect',
 description: 'Earned 100 stars across repos',
 icon: '⭐',
 },
 {
 id: 'pixel_first',
 label: 'Wall Painter',
 description: 'Placed your first pixel on the wall',
 icon: '🎨',
 },
 {
 id: 'night_owl',
 label: 'Night Owl',
 description: 'Committed past midnight 10 times',
 icon: '🦉',
 },
 {
 id: 'dark_matter',
 label: 'Dark Matter',
 description: 'Had a repo go 90 days without commits',
 icon: '🕳️',
 },
]

export function evaluateBadges(params: {
 totalCommits: number
 streakDays: number
 languageCount: number
 mergedPRs: number
 totalStars: number
 hasPlacedPixel: boolean
 nightCommits: number
 inactiveRepos: number
}): string[] {
 const earned: string[] = []

 if (params.totalCommits >= 1) earned.push('first_commit')
 if (params.streakDays >= 7) earned.push('streak_7')
 if (params.streakDays >= 30) earned.push('streak_30')
 if (params.streakDays >= 100) earned.push('streak_100')
 if (params.languageCount >= 5) earned.push('multilingual')
 if (params.mergedPRs >= 10) earned.push('pr_10')
 if (params.totalStars >= 100) earned.push('stars_100')
 if (params.hasPlacedPixel) earned.push('pixel_first')
 if (params.nightCommits >= 10) earned.push('night_owl')
 if (params.inactiveRepos >= 1) earned.push('dark_matter')

 return earned
}
