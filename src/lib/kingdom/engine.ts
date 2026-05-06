import { getBiome } from './biomes'
import type { KingdomState, District, BuildingType, RankTier } from '@/types/kingdom'
import type { NormalisedGitHubData } from '@/types/github'
import { RANK_THRESHOLDS, XP_FORMULA } from '@/types/kingdom'
import { differenceInDays } from 'date-fns'

const BUILDING_LEVELS: Record<number, BuildingType[]> = {
 1: ['farm'],
 2: ['farm', 'barracks'],
 3: ['farm', 'barracks', 'granary'],
 4: ['farm', 'barracks', 'granary', 'watchtower'],
 5: ['farm', 'barracks', 'granary', 'watchtower', 'colosseum'],
}

const STAR_UNLOCKS: Array<{ threshold: number; structure: BuildingType }> = [
 { threshold: 100, structure: 'monument' },
 { threshold: 500, structure: 'temple' },
 { threshold: 1000, structure: 'arena' },
]

export function buildKingdomState(
 data: NormalisedGitHubData,
 existing?: KingdomState
): KingdomState {
 const districts: Record<string, District> = {}

 for (const [repoName, commits] of Object.entries(data.commitsByRepo)) {
 const repo = data.repos.find(r => r.name === repoName)
 const lang = repo?.language?.toLowerCase() ?? 'unknown'
 const commitCount = commits.length

 if (commitCount === 0) continue

 const level = Math.min(5, Math.max(1, Math.floor(commitCount / 20) + 1))
 const lastActivity =
 commits.sort(
 (a, b) =>
 new Date(b.commit.author.date).getTime() -
 new Date(a.commit.author.date).getTime()
 )[0]?.commit.author.date ?? new Date().toISOString()

 if (!districts[lang]) {
 districts[lang] = {
 language: lang,
 level,
 tile: getBiome(lang),
 buildings: BUILDING_LEVELS[level],
 lastActivity,
 commitCount,
 churnScore: 0,
 }
 } else {
 const d = districts[lang]
 d.commitCount += commitCount
 d.level = Math.min(5, Math.max(1, Math.floor(d.commitCount / 20) + 1))
 d.buildings = BUILDING_LEVELS[d.level]
 if (new Date(lastActivity) > new Date(d.lastActivity)) {
 d.lastActivity = lastActivity
 }
 }
 }

 // Castle HP from streak
 const castleHp = Math.min(100, data.streakDays * 5)

 // Star-gated structures
 const totalStars = data.repos.reduce((s, r) => s + r.stargazers_count, 0)
 const unlockedStructures: BuildingType[] = STAR_UNLOCKS
 .filter(u => totalStars >= u.threshold)
 .map(u => u.structure)

 // Merged PR flags (max 10)
 const mergedPrIds = Object.values(data.prsByRepo)
 .flat()
 .filter(pr => pr.merged_at !== null)
 .sort((a, b) => new Date(b.merged_at!).getTime() - new Date(a.merged_at!).getTime())
 .slice(0, 10)
 .map(pr => String(pr.number))

 // Stale PR ruins (open, not updated in 14+ days)
 const cutoff = new Date()
 cutoff.setDate(cutoff.getDate() - 14)
 const ruinIds = Object.values(data.prsByRepo)
 .flat()
 .filter(pr => pr.state === 'open' && new Date(pr.updated_at) < cutoff)
 .map(pr => String(pr.number))

 return {
 userId: '', // caller fills this in
 districts,
 castleHp,
 unlockedStructures,
 activeFlags: mergedPrIds,
 ruins: ruinIds,
 updatedAt: new Date().toISOString(),
 }
}

export function applyDecay(state: KingdomState, lastCommitAt: string | null): KingdomState {
 if (!lastCommitAt) return state

 const daysSince = differenceInDays(new Date(), new Date(lastCommitAt))
 if (daysSince < 1) return state

 const updated = structuredClone(state)
 updated.castleHp = Math.max(0, state.castleHp - daysSince * 5)

 if (daysSince >= 7) {
 // Remove one building from least-active district
 const sorted = Object.entries(updated.districts).sort(
 (a, b) =>
 new Date(a[1].lastActivity).getTime() -
 new Date(b[1].lastActivity).getTime()
 )
 const [, idleDistrict] = sorted[0] ?? []
 if (idleDistrict && idleDistrict.buildings.length > 0) {
 idleDistrict.buildings = idleDistrict.buildings.slice(0, -1)
 }
 }

 if (daysSince >= 14) {
 for (const district of Object.values(updated.districts)) {
 district.level = Math.max(1, district.level - 1)
 district.buildings = BUILDING_LEVELS[district.level]
 }
 }

 updated.updatedAt = new Date().toISOString()
 return updated
}

export function computeXP(
 totalCommits: number,
 streakDays: number,
 mergedPRs: number,
 totalStars: number,
 badgeCount: number
): number {
 return (
 totalCommits * XP_FORMULA.perCommit +
 streakDays * XP_FORMULA.perStreakDay +
 mergedPRs * XP_FORMULA.perMergedPR +
 totalStars * XP_FORMULA.perRepoStar +
 badgeCount * XP_FORMULA.perBadge
 )
}

export function computeRank(xp: number): RankTier {
 const tiers = Object.entries(RANK_THRESHOLDS)
 .sort((a, b) => b[1] - a[1]) as [RankTier, number][]
 return tiers.find(([, threshold]) => xp >= threshold)?.[0] ?? 'settler'
}
