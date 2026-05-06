import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import { createServiceClient } from '@/lib/supabase/server'
import RealmClient from './RealmClient'

export default async function RealmPage() {
 const session = await getServerSession()
 if (!session?.user) redirect('/login')

 const supabase = await createServiceClient()
 const { data: user } = await supabase
 .from('users')
 .select('*, kingdom_state(*), user_badges(*)')
 .eq('login', session.user.login)
 .single()

 const { data: ks } = await supabase
 .from('kingdom_state')
 .select('*')
 .eq('user_id', user?.id)
 .single()

 return <RealmClient user={user} kingdomState={ks} />
}
