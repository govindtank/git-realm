import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
import { getToken } from 'next-auth/jwt'

const PROTECTED = ['/realm', '/pixel-wall', '/leaderboard', '/profile']

export async function middleware(request: NextRequest) {
 const { pathname } = request.nextUrl

 const isProtected = PROTECTED.some(p => pathname.startsWith(`/(app)${p}`) || pathname.startsWith(p))
 if (!isProtected) return NextResponse.next()

 const token = await getToken({ req: request, secret: process.env.NEXTAUTH_SECRET })
 if (!token) {
 return NextResponse.redirect(new URL('/login', request.url))
 }

 return NextResponse.next()
}

export const config = {
 matcher: ['/(app)/:path*', '/realm/:path*', '/pixel-wall', '/leaderboard', '/profile'],
}
