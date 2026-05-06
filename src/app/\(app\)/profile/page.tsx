import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import ProfileClient from './ProfileClient'

export default async function ProfilePage() {
 const session = await getServerSession()
 if (!session?.user) redirect('/login')

 const supabase = await createServiceClient()
 const { data: user } = await supabase
 .from('users')
 .select('*')
 .eq('login', session.user.login)
 .single()

 return <ProfileClient user={user} />
}
