import { NextRequest, NextResponse } from 'next/server'
import { redis, KEYS } from '@/lib/redis'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(req: NextRequest) {
 const { searchParams } = new URL(req.url)
 const scope = searchParams.get('scope') ?? 'global'

 // Try Redis sorted set first
 const cached = await redis.zrange(
 KEYS.leaderboard(scope),
 0, 49,
 { rev: true, withScores: true }
 )

 if (cached && cached.length > 0) {
 return NextResponse.json({ leaderboard: cached })
 }

 // Fallback to Supabase
 const supabase = await createServiceClient()
 const query = supabase
 .from('users')
 .select('login, name, avatar_url, xp, rank, streak_days, primary_lang, country_code')
 .order('xp', { ascending: false })
 .limit(50)

 const { data } = await query
 return NextResponse.json({ leaderboard: data ?? [] }, {
 headers: { 'Cache-Control': 's-maxage=900, stale-while-revalidate=60' }
 })
}
