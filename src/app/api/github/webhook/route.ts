import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { buildKingdomState, computeXP, computeRank, applyDecay } from '@/lib/kingdom/engine'
import { evaluateBadges } from '@/lib/kingdom/achievements'
import { createServiceClient } from '@/lib/supabase/server'
import { redis, KEYS } from '@/lib/redis'

export async function POST(req: NextRequest) {
 const session = await getServerSession()
 if (!session?.user?.login) {
 return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
 }

 // Prevent concurrent syncs
 const lockKey = KEYS.syncLock(session.user.githubId)
 const locked = await redis.get(lockKey)
 if (locked) {
 return NextResponse.json({ error: 'Sync already in progress' }, { status: 429 })
 }

 try {
 const supabase = await createServiceClient()
 const payload = await req.json()

 // Handle push events - update user commit data
 if (payload.event === 'push') {
 const userId = payload.installation?.account_id || session.user.githubId

 // Fetch updated commits since last sync
 const { data: recentCommits } = await fetch('https://api.github.com/repos/' +
 payload.repository.name + '/commits?per_page=100', {
 headers: { Authorization: `Bearer ${session.accessToken}` },
 }).then(r => r.json())

 if (recentCommits && recentCommits.length > 0) {
 await supabase.from('repo_snapshots').upsert({
 user_id: userId,
 repo_name: payload.repository.name,
 commit_count: recentCommits.length,
 synced_at: new Date().toISOString(),
 }, { onConflict: 'user_id, repo_name' })

 // Trigger kingdom update for this user
 const syncRes = await fetch('/api/github/sync', {
 method: 'POST',
 headers: { Authorization: `Bearer ${session.accessToken}` },
 })
 return syncRes
 }
 }

 // Handle pull_request event
 if (payload.event === 'pull_request') {
 const pr = payload.pull_request as any

 await supabase.from('repo_snapshots').upsert({
 user_id: session.user.id,
 repo_name: payload.repository.name,
 pr_merged: pr.merged_at ? 1 : 0,
 pr_open: !pr.merged_at ? 1 : 0,
 synced_at: new Date().toISOString(),
 }, { onConflict: 'user_id, repo_name' })

 // Refresh kingdom state
 await fetch('/api/github/sync', {
 method: 'POST',
 headers: { Authorization: `Bearer ${session.accessToken}` },
 })
 }

 return NextResponse.json({ received: true })
 } catch (err) {
 console.error('Webhook error:', err)
 return NextResponse.json({ error: 'Processing failed' }, { status: 500 })
 }
}
