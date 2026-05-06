import { redis, KEYS } from '@/lib/redis'
import { COOLDOWN_SECONDS } from '@/types/pixel'

export async function checkCooldown(userId: string): Promise<number> {
 const ttl = await redis.ttl(KEYS.cooldown(userId))
 return Math.max(0, ttl)
}

export async function setCooldown(userId: string): Promise<void> {
 await redis.set(KEYS.cooldown(userId), '1', { ex: COOLDOWN_SECONDS })
}
