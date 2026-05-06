import { ImageResponse } from '@vercel/og'
import { createServiceClient } from '@/lib/supabase/server'

export const runtime = 'edge'

export async function GET(
 _req: Request,
 { params }: { params: { username: string } }
) {
 const supabase = await createServiceClient()
 const { data: user } = await supabase
 .from('users')
 .select('name, login, avatar_url, xp, rank, streak_days, kingdom_health, primary_lang')
 .eq('login', params.username)
 .single()

 if (!user) return new Response('Not found', { status: 404 })

 return new ImageResponse(
 (
 <div
 style={{
 width: '1200px', height: '630px',
 background: '#0d1117',
 display: 'flex', flexDirection: 'column',
 justifyContent: 'center', alignItems: 'flex-start',
 padding: '60px 80px',
 fontFamily: 'system-ui',
 }}
 >
 <div style={{ display: 'flex', alignItems: 'center', gap: '24px', marginBottom: '32px' }}>
 {/* eslint-disable-next-line @next/next/no-img-element */}
 <img src={user.avatar_url} width={80} height={80} style={{ borderRadius: '50%' }} alt="" />
 <div>
 <p style={{ color: 'white', fontSize: '36px', fontWeight: 600, margin: 0 }}>
 {user.name ?? user.login}'s Realm
 </p>
 <p style={{ color: '#8b949e', fontSize: '20px', margin: '4px 0 0' }}>
 @{user.login} · {user.rank}
 </p>
 </div>
 </div>
 <div style={{ display: 'flex', gap: '40px', color: 'white' }}>
 <div>
 <p style={{ color: '#8b949e', fontSize: '16px', margin: '0 0 4px' }}>Streak</p>
 <p style={{ fontSize: '48px', fontWeight: 700, margin: 0, color: '#ff922b' }}>
 {user.streak_days}d
 </p>
 </div>
 <div>
 <p style={{ color: '#8b949e', fontSize: '16px', margin: '0 0 4px' }}>XP</p>
 <p style={{ fontSize: '48px', fontWeight: 700, margin: 0, color: '#4D96FF' }}>
 {user.xp.toLocaleString()}
 </p>
 </div>
 <div>
 <p style={{ color: '#8b949e', fontSize: '16px', margin: '0 0 4px' }}>Castle HP</p>
 <p style={{ fontSize: '48px', fontWeight: 700, margin: 0, color: '#6BCB77' }}>
 {user.kingdom_health}%
 </p>
 </div>
 </div>
 <p style={{ position: 'absolute', bottom: '40px', right: '60px', color: '#30363d', fontSize: '18px' }}>
 gitrealm.dev
 </p>
 </div>
 ),
 { width: 1200, height: 630 }
 )
}
