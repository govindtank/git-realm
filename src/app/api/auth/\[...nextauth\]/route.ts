import NextAuth from 'next-auth'
import GitHub from 'next-auth/providers/github'
import { createServiceClient } from '@/lib/supabase/server'

const handler = NextAuth({
 providers: [
 GitHub({
 clientId: process.env.GITHUB_CLIENT_ID!,
 clientSecret: process.env.GITHUB_CLIENT_SECRET!,
 authorization: {
 params: { scope: 'read:user read:org user:email' },
 },
 }),
 ],
 callbacks: {
 async signIn({ user, account, profile }) {
 if (account?.provider !== 'github' || !profile) return false

 const supabase = await createServiceClient()
 const ghProfile = profile as any

 // Fetch orgs using access token
 let orgs: string[] = []
 try {
 const orgsRes = await fetch('https://api.github.com/user/orgs?per_page=30', {
 headers: { Authorization: `Bearer ${account.access_token}` },
 })
 const orgsData = await orgsRes.json()
 orgs = orgsData.map((o: any) => o.login)
 } catch {}

 await supabase.from('users').upsert({
 github_id: ghProfile.id,
 login: ghProfile.login,
 name: ghProfile.name ?? null,
 avatar_url: ghProfile.avatar_url,
 location: ghProfile.location ?? null,
 orgs,
 }, { onConflict: 'github_id' })

 return true
 },
 async jwt({ token, account, profile }) {
 if (profile) {
 const ghProfile = profile as any
 token.githubId = ghProfile.id
 token.login = ghProfile.login
 }
 if (account?.access_token) {
 token.accessToken = account.access_token
 }
 return token
 },
 async session({ session, token }) {
 session.user.githubId = token.githubId as number
 session.user.login = token.login as string
 session.accessToken = token.accessToken as string
 return session
 },
 },
 pages: {
 signIn: '/login',
 },
})

export { handler as GET, handler as POST }
