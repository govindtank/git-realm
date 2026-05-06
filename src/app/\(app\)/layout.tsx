import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'
import Sidebar from '@/components/ui/Sidebar'
import BottomNav from '@/components/ui/BottomNav'

export default async function AppLayout({
 children,
}: {
 children: React.ReactNode
}) {
 const session = await getServerSession()
 if (!session?.user) redirect('/login')

 return (
 <div className="min-h-screen bg-[#0d1117] text-white flex">
 <Sidebar />
 <main className="flex-1 min-w-0">
 <header className="sticky top-0 z-40 bg-[#0d1117]/80 backdrop-blur-md border-b border-white/5 px-6 py-4">
 <h1 className="text-xl font-semibold text-white">Git Realm</h1>
 </header>
 <div className="p-6 max-w-7xl mx-auto w-full">
 {children}
 </div>
 </main>
 <BottomNav />
 </div>
 )
}
