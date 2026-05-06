import { NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { syncGitHubData } from '@/lib/github/sync'
import { buildKingdomState, computeXP, computeRank, applyDecay } from '@/lib/kingdom/engine'
import { evaluateBadges } from '@/lib/kingdom/achievements'
import { createServiceClient } from '@/lib/supabase/server'
import { redis, KEYS } from '@/lib/redis'

export async function POST() {
 const session = await getServerSession()
 if (!session?.user?.login) {
 return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
 }

 // Prevent concurrent syncs
 const lockKey = KEYS.syncLock(session.user.githubId)
 const locked = await redis.set(lockKey, '1', { ex: 60, nx: true })
 if (!locked) {
 return NextResponse.json({ error: 'Sync already in progress' }, { status: 429 })
 }

 try {
 const supabase = await createServiceClient()
 const data = await syncGitHubData(session.accessToken)

 // Upsert repo snapshots
 for (const [repoName, commits] of Object.entries(data.commitsByRepo)) {
 const repo = data.repos.find(r => r.name === repoName)
 const prs = data.prsByRepo[repoName] ?? []
 await supabase.from('repo_snapshots').upsert({
 user_id: session.user.id,
 repo_name: repoName,
 language: repo?.language ?? null,
 commit_count: commits.length,
 pr_merged: prs.filter(p => p.merged_at).length,
 pr_open: prs.filter(p => p.state === 'open').length,
 stars: repo?.stargazers_count ?? 0,
 forks: repo?.forks_count ?? 0,
 last_pushed: repo?.pushed_at ?? null,
 synced_at: new Date().toISOString(),
 }, { onConflict: 'user_id, repo_name' })
 }

 // Build + persist kingdom state
 const kingdomState = buildKingdomState(data)
 const { data: userRow } = await supabase
 .from('users').select('id, last_commit_at').eq('login', session.user.login).single()

 const decayed = applyDecay(kingdomState, data.lastCommitAt)
 decayed.userId = userRow?.id ?? ''

 await supabase.from('kingdom_state').upsert({
 user_id: userRow?.id,
 districts: decayed.districts,
 castle_hp: decayed.castleHp,
 unlocked_structures: decayed.unlockedStructures,
 active_flags: decayed.activeFlags,
 ruins: decayed.ruins,
 updated_at: new Date().toISOString(),
 }, { onConflict: 'user_id' })

 // Compute XP + rank
 const totalStars = data.repos.reduce((s, r) => s + r.stargazers_count, 0)
 const totalMerged = Object.values(data.prsByRepo).flat().filter(p => p.merged_at).length
 const { data: badgeRows } = await supabase.from('user_badges')
 .select('badge_id').eq('user_id', userRow?.id)
 const badgeCount = badgeRows?.length ?? 0

 const xp = computeXP(data.totalCommits, data.streakDays, totalMerged, totalStars, badgeCount)
 const rank = computeRank(xp)

 await supabase.from('users').update({
 total_commits: data.totalCommits,
 streak_days: data.streakDays,
 last_commit_at: data.lastCommitAt,
 kingdom_health: decayed.castleHp,
 primary_lang: data.primaryLang,
 orgs: data.orgs.map(o => o.login),
 xp,
 rank,
 synced_at: new Date().toISOString(),
 }).eq('login', session.user.login)

 // Evaluate + award badges
 const newBadgeIds = evaluateBadges({
 totalCommits: data.totalCommits,
 streakDays: data.streakDays,
 languageCount: Object.keys(decayed.districts).length,
 mergedPRs: totalMerged,
 totalStars,
 hasPlacedPixel: false,
 nightCommits: 0,
 inactiveRepos: 0,
 })
 for (const badgeId of newBadgeIds) {
 await supabase.from('user_badges').upsert(
 { user_id: userRow?.id, badge_id: badgeId },
 { onConflict: 'user_id, badge_id', ignoreDuplicates: true }
 )
 }

 // Cache kingdom state in Redis
 await redis.set(
 KEYS.kingdom(session.user.githubId),
 JSON.stringify(decayed),
 { ex: 900 }
 )

 // Update leaderboard sorted sets
 await redis.zadd(KEYS.leaderboard('global'), { score: xp, member: session.user.login })
 if (userRow) {
 const { data: u } = await supabase.from('users')
 .select('country_code, primary_lang').eq('id', userRow.id).single()
 if (u?.country_code) {
 await redis.zadd(KEYS.leaderboard(`country:${u.country_code}`), { score: xp, member: session.user.login })
 }
 if (u?.primary_lang) {
 await redis.zadd(KEYS.leaderboard(`language:${u.primary_lang}`), { score: xp, member: session.user.login })
 }
 }

 return NextResponse.json({ success: true, kingdom: decayed, xp, rank })
 } finally {
 await redis.del(lockKey)
 }
}
