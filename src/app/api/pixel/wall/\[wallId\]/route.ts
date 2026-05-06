import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(
 _req: NextRequest,
 { params }: { params: { wallId: string } }
) {
 const supabase = await createServiceClient()

 const { data: pixels, error } = await supabase
 .from('pixel_wall_state')
 .select('x, y, color, user_id, placed_at')
 .eq('wall_id', params.wallId)

 if (error) return NextResponse.json({ error: error.message }, { status: 500 })

 return NextResponse.json({ pixels: pixels ?? [] }, {
 headers: { 'Cache-Control': 's-maxage=1, stale-while-revalidate=59' }
 })
}
