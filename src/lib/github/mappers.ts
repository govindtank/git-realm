import type { NormalisedGitHubData, GitHubCommit } from '@/types/github'

export function computeStreak(allCommits: GitHubCommit[]): number {
 if (allCommits.length === 0) return 0

 const days = new Set(
 allCommits.map(c => c.commit.author.date.slice(0, 10))
 )

 let streak = 0
 const today = new Date()
 const d = new Date(today)
 d.setHours(0, 0, 0, 0)

 while (true) {
 const key = d.toISOString().slice(0, 10)
 if (days.has(key)) {
 streak++
 d.setDate(d.getDate() - 1)
 } else {
 break
 }
 }
 return streak
}

export function derivePrimaryLang(
 commitsByRepo: NormalisedGitHubData['commitsByRepo'],
 repoLangs: Record<string, string | null>
): string | null {
 const counts: Record<string, number> = {}
 for (const [repo, commits] of Object.entries(commitsByRepo)) {
 const lang = repoLangs[repo]
 if (!lang) continue
 counts[lang] = (counts[lang] ?? 0) + commits.length
 }
 const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1])
 return sorted[0]?.[0] ?? null
}
