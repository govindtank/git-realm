import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import LeaderboardClient from './LeaderboardClient'

export default async function LeaderboardPage() {
 const session = await getServerSession()
 if (!session?.user) redirect('/login')

 return <LeaderboardClient session={session} />
}
