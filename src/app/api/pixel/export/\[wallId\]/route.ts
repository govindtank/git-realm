import { NextRequest, NextResponse } from 'next/server'
import { createServiceClient } from '@/lib/supabase/server'

export async function GET(
 _req: NextRequest,
 { params }: { params: { wallId: string } }
) {
 const supabase = await createServiceClient()

 // Fetch all pixels for this wall
 const { data: pixels } = await supabase
 .from('pixel_wall_state')
 .select('x, y, color, user_id')
 .eq('wall_id', params.wallId)
 .order('x')
 .order('y')

 return NextResponse.json(pixels ?? [])
}
