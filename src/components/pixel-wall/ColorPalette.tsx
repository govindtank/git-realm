'use client'
import { PIXEL_PALETTE } from '@/types/pixel'

interface Props {
 selected: string
 onSelect: (color: string) => void
}

export default function ColorPalette({ selected, onSelect }: Props) {
 return (
 <div className="grid grid-cols-8 gap-1 p-2 bg-black/40 rounded-xl backdrop-blur-sm">
 {PIXEL_PALETTE.map(color => (
 <button
 key={color}
 onClick={() => onSelect(color)}
 className="w-7 h-7 rounded transition-transform hover:scale-110 active:scale-95"
 style={{
 background: color,
 outline: selected === color ? '2px solid white' : '2px solid transparent',
 outlineOffset: '1px',
 }}
 title={color}
 />
 ))}
 </div>
 )
}
