import { Redis } from '@upstash/redis'

export const redis = new Redis({
 url: process.env.UPSTASH_REDIS_REST_URL!,
 token: process.env.UPSTASH_REDIS_REST_TOKEN!,
})

export const KEYS = {
 kingdom: (githubId: number) => `kingdom:${githubId}`,
 leaderboard: (scope: string) => `leaderboard:${scope}`,
 cooldown: (userId: string) => `cooldown:pixel:${userId}`,
 wallPixels: (wallId: string) => `wall:${wallId}:pixels`,
 syncLock: (githubId: number) => `sync:lock:${githubId}`,
}
