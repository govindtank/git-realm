import { createServiceClient } from '@/lib/supabase/server'

export async function isEligibleToPaint(userId: string): Promise<{
 eligible: boolean
 currentCommits: number
 required: number
}> {
 const supabase = await createServiceClient()
 const { data } = await supabase
 .from('users')
 .select('total_commits')
 .eq('id', userId)
 .single()

 const currentCommits = data?.total_commits ?? 0
 return {
 eligible: currentCommits >= 50,
 currentCommits,
 required: 50,
 }
}

export async function isInCommunity(
 userId: string,
 wallType: 'org' | 'country' | 'language',
 wallKey: string
): Promise<boolean> {
 const supabase = await createServiceClient()
 const { data } = await supabase
 .from('users')
 .select('orgs, country_code, primary_lang')
 .eq('id', userId)
 .single()

 if (!data) return false

 switch (wallType) {
 case 'org':
 return (data.orgs ?? []).includes(wallKey)
 case 'country':
 return data.country_code === wallKey
 case 'language':
 return data.primary_lang?.toLowerCase() === wallKey.toLowerCase()
 default:
 return false
 }
}
