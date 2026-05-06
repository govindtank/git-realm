export interface PixelWall {
 id: string
 wallType: 'org' | 'country' | 'language'
 wallKey: string
 width: number
 height: number
 createdAt: string
}

export interface PixelEvent {
 id: number
 wallId: string
 x: number
 y: number
 color: string
 userId: string | null
 placedAt: string
 user?: {
 login: string
 avatarUrl: string
 rank: string
 }
}

export interface PlacePixelRequest {
 wallId: string
 x: number
 y: number
 color: string
}

export interface PlacePixelResponse {
 success: boolean
 cooldownRemaining?: number // seconds
 error?: string
}

export const COOLDOWN_SECONDS = 300
export const MIN_COMMITS_REQUIRED = 50

export const PIXEL_PALETTE: string[] = [
 '#FF6B6B','#FF8E53','#FFD93D','#6BCB77',
 '#4D96FF','#C77DFF','#F72585','#4CC9F0',
 '#FFFFFF','#E8E8E8','#B0B0B0','#707070',
 '#3D3D3D','#1A1A1A','#000000','#1B4332',
 '#1D3557','#2D6A4F','#7B2D8B','#B5179E',
 '#023E8A','#E9C46A','#264653','#2A9D8F',
 '#E76F51','#F4A261','#457B9D','#A8DADC',
 '#E63946','#52B788','#9B5DE5','#00BBF9',
]
