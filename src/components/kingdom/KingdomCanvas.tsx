'use client'
import { useEffect, useRef, useCallback } from 'react'
import { Application, Container, Graphics, Sprite, Ticker, ColorMatrixFilter } from 'pixi.js'
import type { KingdomState } from '@/types/kingdom'
import { BIOME_COLORS } from '@/lib/kingdom/biomes'

interface Props {
 kingdom: KingdomState
 onDistrictClick?: (language: string) => void
}

export default function KingdomCanvas({ kingdom, onDistrictClick }: Props) {
 const containerRef = useRef<HTMLDivElement>(null)
 const appRef = useRef<Application | null>(null)
 const stageRef = useRef<Container | null>(null)
 const isDragging = useRef(false)
 const lastPointer = useRef({ x: 0, y: 0 })

 const render = useCallback((app: Application, state: KingdomState) => {
 const stage = new Container()
 app.stage.removeChildren()
 app.stage.addChild(stage)
 stageRef.current = stage

 const cx = app.screen.width / 2
 const cy = app.screen.height / 2

 const districts = Object.entries(state.districts)
 const radius = Math.min(160, 60 + districts.length * 18)

 // Draw terrain tiles per district
 districts.forEach(([lang, district], i) => {
 const angle = (i / districts.length) * Math.PI * 2 - Math.PI / 2
 const dx = cx + radius * Math.cos(angle)
 const dy = cy + radius * Math.sin(angle)

 const tileSize = 40 + district.level * 8
 const color = BIOME_COLORS[district.tile]

 const g = new Graphics()
 g.roundRect(-tileSize / 2, -tileSize / 2, tileSize, tileSize, 6)
 g.fill({ color })
 g.stroke({ color: 0xffffff, alpha: 0.15, width: 0.5 })
 g.x = dx
 g.y = dy
 g.interactive = true
 g.cursor = 'pointer'
 g.on('pointerdown', (e) => {
 e.stopPropagation()
 onDistrictClick?.(lang)
 })

 // Grayscale filter for decaying districts
 const daysSince = Math.floor(
 (Date.now() - new Date(district.lastActivity).getTime()) / 86400000
 )
 if (daysSince >= 7) {
 const grayFilter = new ColorMatrixFilter()
 grayFilter.desaturate()
 g.filters = [grayFilter]
 }

 stage.addChild(g)

 // District buildings
 district.buildings.forEach((_, bi) => {
 const bg = new Graphics()
 const bx = dx + (bi - 1) * 10
 const by = dy - tileSize / 2 - 6
 bg.rect(-4, -4, 8, 8)
 bg.fill({ color: 0xffffff, alpha: 0.6 })
 bg.x = bx
 bg.y = by
 stage.addChild(bg)
 })
 })

 // Castle (center)
 const castleColor = state.castleHp > 60
 ? 0x4D96FF
 : state.castleHp > 30
 ? 0xFFD93D
 : 0xFF6B6B

 const castle = new Graphics()
 const castleR = 28
 castle.circle(0, 0, castleR)
 castle.fill({ color: castleColor })
 castle.stroke({ color: 0xffffff, alpha: 0.4, width: 1.5 })
 castle.x = cx
 castle.y = cy
 stage.addChild(castle)

 // HP ring
 const ring = new Graphics()
 const startAngle = -Math.PI / 2
 const endAngle = startAngle + (state.castleHp / 100) * Math.PI * 2
 ring.arc(cx, cy, castleR + 6, startAngle, endAngle)
 ring.stroke({ color: castleColor, width: 3, cap: 'round' })
 stage.addChild(ring)

 // Idle pulse animation on castle
 let t = 0
 app.ticker.add(() => {
 t += 0.02
 castle.scale.set(1 + Math.sin(t) * 0.03)
 })
 }, [onDistrictClick])

 useEffect(() => {
 if (!containerRef.current) return

 let destroyed = false
 const app = new Application()

 app.init({
 resizeTo: containerRef.current,
 backgroundColor: 0x0d1117,
 antialias: true,
 autoDensity: true,
 resolution: window.devicePixelRatio || 1,
 }).then(() => {
 if (destroyed || !containerRef.current) return
 containerRef.current.appendChild(app.canvas)
 appRef.current = app
 render(app, kingdom)

 // Pan
 app.canvas.addEventListener('pointerdown', (e) => {
 isDragging.current = true
 lastPointer.current = { x: e.clientX, y: e.clientY }
 })
 app.canvas.addEventListener('pointermove', (e) => {
 if (!isDragging.current || !stageRef.current) return
 const dx = e.clientX - lastPointer.current.x
 const dy = e.clientY - lastPointer.current.y
 stageRef.current.x += dx
 stageRef.current.y += dy
 lastPointer.current = { x: e.clientX, y: e.clientY }
 })
 app.canvas.addEventListener('pointerup', () => { isDragging.current = false })

 // Zoom
 app.canvas.addEventListener('wheel', (e) => {
 if (!stageRef.current) return
 const scale = stageRef.current.scale.x
 const newScale = Math.min(3, Math.max(0.5, scale - e.deltaY * 0.001))
 stageRef.current.scale.set(newScale)
 })

 // Double tap: reset
 app.canvas.addEventListener('dblclick', () => {
 if (!stageRef.current) return
 stageRef.current.x = 0
 stageRef.current.y = 0
 stageRef.current.scale.set(1)
 })
 })

 return () => {
 destroyed = true
 app.destroy(true, { children: true })
 }
 }, [kingdom, render])

 return (
 <div
 ref={containerRef}
 className="w-full h-full touch-none"
 style={{ background: '#0d1117' }}
 />
 )
}
