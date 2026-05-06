import { createGitHubClient, fetchWithRetry } from './client'
import { computeStreak, derivePrimaryLang } from './mappers'
import type { NormalisedGitHubData } from '@/types/github'
import { subDays } from 'date-fns'

export async function syncGitHubData(
 accessToken: string
): Promise<NormalisedGitHubData> {
 const octokit = createGitHubClient(accessToken)
 const since = subDays(new Date(), 365).toISOString()

 // Fetch repos (last 90 days activity)
 const { data: repos } = await fetchWithRetry(() =>
 octokit.rest.repos.listForAuthenticatedUser({
 sort: 'pushed',
 per_page: 100,
 pushed_after: subDays(new Date(), 90).toISOString(),
 })
 )

 const commitsByRepo: Record<string, any[]> = {}
 const repoLangs: Record<string, string | null> = {}
 const prsByRepo: Record<string, any[]> = {}

 for (const repo of repos.slice(0, 30)) {
 repoLangs[repo.name] = repo.language

 try {
 const { data: commits } = await fetchWithRetry(() =>
 octokit.rest.repos.listCommits({
 owner: repo.owner.login,
 repo: repo.name,
 since,
 per_page: 100,
 })
 )
 commitsByRepo[repo.name] = commits

 const { data: prs } = await fetchWithRetry(() =>
 octokit.rest.pulls.list({
 owner: repo.owner.login,
 repo: repo.name,
 state: 'all',
 per_page: 30,
 sort: 'updated',
 })
 )
 prsByRepo[repo.name] = prs
 } catch {
 commitsByRepo[repo.name] = []
 prsByRepo[repo.name] = []
 }
 }

 const { data: orgs } = await fetchWithRetry(() =>
 octokit.rest.orgs.listForAuthenticatedUser({ per_page: 30 })
 )

 const allCommits = Object.values(commitsByRepo).flat()
 const totalCommits = allCommits.length
 const streakDays = computeStreak(allCommits)
 const primaryLang = derivePrimaryLang(commitsByRepo, repoLangs)
 const lastCommitAt =
 allCommits.sort(
 (a, b) =>
 new Date(b.commit.author.date).getTime() -
 new Date(a.commit.author.date).getTime()
 )[0]?.commit.author.date ?? null

 return {
 repos: repos as any,
 commitsByRepo,
 prsByRepo,
 orgs: orgs as any,
 totalCommits,
 streakDays,
 lastCommitAt,
 primaryLang,
 }
}
