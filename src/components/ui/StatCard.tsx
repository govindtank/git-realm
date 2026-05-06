interface Props {
 label: string
 value: string | number
 icon?: string
 colorClass?: string
}

export default function StatCard({ label, value, icon, colorClass }: Props) {
 return (
 <div className="bg-black/60 backdrop-blur-sm rounded-xl p-4 flex items-center gap-3">
 {icon && <span className="text-2xl">{icon}</span>}
 <div>
 <p className="text-white/50 text-xs mb-1">{label}</p>
 <p className="text-white font-semibold text-lg">{value.toLocaleString()}</p>
 </div>
 </div>
 )
}
