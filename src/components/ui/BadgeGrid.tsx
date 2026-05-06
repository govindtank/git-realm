interface Badge {
 id: string
 label: string
 description: string
 icon: string
}

interface Props {
 badges: Badge[]
}

export default function BadgeGrid({ badges }: Props) {
 return (
 <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
 {badges.map(badge => (
 <div key={badge.id} className="bg-black/60 backdrop-blur-sm rounded-xl p-4 text-center group hover:bg-white/5 transition-colors">
 <div className="text-3xl mb-2">{badge.icon}</div>
 <p className="text-white font-medium text-sm">{badge.label}</p>
 <p className="text-white/40 text-xs mt-1 line-clamp-2">{badge.description}</p>
 </div>
 ))}
 {badges.length === 0 && (
 <p className="text-white/40 text-sm col-span-full text-center py-8">No badges yet. Complete challenges to earn them!</p>
 )}
 </div>
 )
}
