import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { isEligibleToPaint, isInCommunity } from '@/lib/pixel-wall/eligibility'
import { checkCooldown, setCooldown } from '@/lib/pixel-wall/cooldown'
import { createServiceClient } from '@/lib/supabase/server'
import { z } from 'zod'

const schema = z.object({
 wallId: z.string().uuid(),
 x: z.number().int().min(0).max(511),
 y: z.number().int().min(0).max(511),
 color: z.string().regex(/^#[0-9A-Fa-f]{6}$/),
})

export async function POST(req: NextRequest) {
 const session = await getServerSession()
 if (!session?.user) {
 return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
 }

 const body = await req.json()
 const parsed = schema.safeParse(body)
 if (!parsed.success) {
 return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
 }

 const { wallId, x, y, color } = parsed.data

 // Eligibility gate
 const supabase = await createServiceClient()
 const { data: userRow } = await supabase
 .from('users').select('id').eq('login', session.user.login).single()
 if (!userRow) return NextResponse.json({ error: 'User not found' }, { status: 404 })

 const eligibility = await isEligibleToPaint(userRow.id)
 if (!eligibility.eligible) {
 return NextResponse.json({
 error: `Need ${eligibility.required} commits. You have ${eligibility.currentCommits}.`,
 currentCommits: eligibility.currentCommits,
 required: eligibility.required,
 }, { status: 403 })
 }

 // Community check
 const { data: wall } = await supabase
 .from('pixel_walls').select('wall_type, wall_key').eq('id', wallId).single()
 if (!wall) return NextResponse.json({ error: 'Wall not found' }, { status: 404 })

 const inCommunity = await isInCommunity(userRow.id, wall.wall_type, wall.wall_key)
 if (!inCommunity) {
 return NextResponse.json({
 error: `You must be a member of this ${wall.wall_type} to paint here.`
 }, { status: 403 })
 }

 // Cooldown check
 const cooldownRemaining = await checkCooldown(userRow.id)
 if (cooldownRemaining > 0) {
 return NextResponse.json({
 success: false,
 cooldownRemaining,
 }, { status: 429 })
 }

 // Write pixel
 await supabase.from('pixel_events').insert({
 wall_id: wallId,
 x,
 y,
 color,
 user_id: userRow.id,
 })

 await supabase.from('pixel_wall_state').upsert({
 wall_id: wallId,
 x,
 y,
 color,
 user_id: userRow.id,
 placed_at: new Date().toISOString(),
 }, { onConflict: 'wall_id, x, y' })

 // Set cooldown
 await setCooldown(userRow.id)

 return NextResponse.json({ success: true })
}
