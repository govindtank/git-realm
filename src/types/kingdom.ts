export type BiomeType =
 | 'jungle' | 'iron_mines' | 'plains' | 'highlands'
 | 'tundra' | 'desert' | 'volcanic' | 'vineyard'
 | 'wetlands' | 'grassland'

export interface District {
 language: string
 level: number // 1–5
 tile: BiomeType
 buildings: BuildingType[]
 lastActivity: string // ISO date
 commitCount: number
 churnScore: number
}

export type BuildingType =
 | 'farm' | 'barracks' | 'granary' | 'watchtower' | 'colosseum'
 | 'monument' | 'temple' | 'arena'

export interface KingdomState {
 userId: string
 districts: Record<string, District>
 castleHp: number
 unlockedStructures: BuildingType[]
 activeFlags: string[]
 ruins: string[]
 updatedAt: string
}

export interface KingdomUser {
 id: string
 login: string
 name: string | null
 avatarUrl: string
 totalCommits: number
 streakDays: number
 lastCommitAt: string | null
 kingdomHealth: number
 xp: number
 rank: RankTier
 primaryLang: string | null
 countryCode: string | null
 orgs: string[]
}

export type RankTier =
 | 'settler' | 'vassal' | 'knight' | 'baron'
 | 'count' | 'duke' | 'king'

export interface Badge {
 id: string
 label: string
 description: string
 icon: string
 earnedAt?: string
}

export const XP_FORMULA = {
 perCommit: 10,
 perStreakDay: 50,
 perMergedPR: 25,
 perRepoStar: 5,
 perBadge: 100,
} as const

export const RANK_THRESHOLDS: Record<RankTier, number> = {
 settler: 0,
 vassal: 500,
 knight: 2000,
 baron: 5000,
 count: 10000,
 duke: 25000,
 king: 50000,
}
