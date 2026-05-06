import { getServerSession } from 'next-auth'
import { redirect } from 'next/navigation'

export default async function LandingPage() {
 const session = await getServerSession()
 
 if (session?.user) redirect('/realm')

 return (
 <div className="min-h-screen bg-[#0d1117] text-white flex items-center justify-center">
 <div className="max-w-4xl mx-auto px-6 py-20 space-y-8">
 {/* Hero Section */}
 <div className="text-center">
 <h1 className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-blue-400 via-purple-400 to-orange-400 bg-clip-text text-transparent">
 Git Realm
 </h1>
 <p className="text-xl md:text-2xl text-white/70 max-w-2xl mx-auto">
 Your GitHub commit history as a living RPG kingdom. 
 Build districts, raise your rank, and collaborate on community pixel walls.
 </p>
 </div>

 {/* Features Grid */}
 <div className="grid md:grid-cols-3 gap-6 mt-12">
 <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-white/5 hover:border-white/10 transition-colors">
 <div className="text-4xl mb-4">🏰</div>
 <h3 className="text-white font-semibold mb-2">Build Your Kingdom</h3>
 <p className="text-white/60 text-sm">Each programming language you commit in spawns a unique biome district. 
 Merged PRs plant victory flags. Repo stars unlock legendary structures.</p>
 </div>

 <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-white/5 hover:border-white/10 transition-colors">
 <div className="text-4xl mb-4">🔥</div>
 <h3 className="text-white font-semibold mb-2">Streak Matters</h3>
 <p className="text-white/60 text-sm">Every day you code, your kingdom grows. Miss days and it decays. 
 Your streak is your castle's health.</p>
 </div>

 <div className="bg-black/40 backdrop-blur-sm rounded-xl p-6 border border-white/5 hover:border-white/10 transition-colors">
 <div className="text-4xl mb-4">🎨</div>
 <h3 className="text-white font-semibold mb-2">Community Pixel Wall</h3>
 <p className="text-white/60 text-sm">Collaborate on a shared live pixel canvas with fellow developers 
 from your org, country, or primary language.</p>
 </div>
 </div>

 {/* CTA */}
 <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
 <button
 onClick={() => window.location.href = '/login'}
 className="px-8 py-4 bg-white text-black font-semibold rounded-xl hover:bg-white/90 transition-colors"
 >
 Continue with GitHub
 </button>
 
 <a
 href="#"
 className="px-8 py-4 bg-black/40 backdrop-blur-sm text-white font-semibold rounded-xl hover:bg-black/50 transition-colors border border-white/10"
 >
 Learn More
 </a>
 </div>

 {/* Requirements */}
 <div className="bg-black/20 rounded-xl p-6 mt-8 border border-white/5">
 <h3 className="text-white font-semibold mb-4">How It Works</h3>
 <ol className="space-y-3 text-sm text-white/70">
 <li className="flex gap-3">
 <span className="text-orange-400 font-bold">1.</span>
 Continue with GitHub to link your account
 </li>
 <li className="flex gap-3">
 <span className="text-blue-400 font-bold">2.</span>
 Commit code in any language to build districts
 </li>
 <li className="flex gap-3">
 <span className="text-purple-400 font-bold">3.</span>
 Merge PRs and earn stars for unlocked structures
 </li>
 <li className="flex gap-3">
 <span className="text-green-400 font-bold">4.</span>
 Complete challenges to earn achievements
 </li>
 </ol>
 </div>
 </div>
 </div>
 </div>
 )
}
