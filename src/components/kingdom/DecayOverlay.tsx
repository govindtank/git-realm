'use client'
import { useEffect, useState } from 'react'

interface DecayState {
 decayPercentage: number // 0-100
 message: string
}

export default function DecayOverlay({ decayPercentage }: Pick<DecayState, 'decayPercentage'>) {
 const [displayDecay, setDisplayDecay] = useState(decayPercentage)

 useEffect(() => {
 setDisplayDecay(decayPercentage)
 }, [decayPercentage])

 if (displayDecay === 0) return null

 const intensity = Math.min(1, displayDecay / 50)
 const filterColor = `rgba(0, ${Math.floor(50 - 35 * intensity)}, 0, 0.2)`

 return (
 <div
 style={{
 position: 'fixed', inset: 0, pointerEvents: 'none',
 backgroundColor: 'transparent',
 mixBlendMode: 'overlay',
 backdropFilter: `blur(${displayDecay * 0.3}px)`,
 filter: `sepia(1) hue-rotate(${180 - displayDecay}deg) saturate(${2 - intensity})`,
 zIndex: 9999,
 }}
 />
 )
}
