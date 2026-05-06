import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import PixelWallClient from './PixelWallClient'

export default async function PixelWallPage() {
 const session = await getServerSession()
 if (!session?.user) redirect('/login')

 const supabase = await createServiceClient()
 const { data: user } = await supabase
 .from('users')
 .select('id, total_commits, orgs, country_code, primary_lang')
 .eq('login', session.user.login)
 .single()

 return <PixelWallClient user={user} />
}
