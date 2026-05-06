import { Octokit } from 'octokit'

export function createGitHubClient(accessToken: string) {
 return new Octokit({
 auth: accessToken,
 throttle: {
 onRateLimit: (retryAfter: number, options: { method: string; url: string }) => {
 console.warn(`Rate limit hit: ${options.method} ${options.url}. Retrying after ${retryAfter}s`)
 return retryAfter <= 60
 },
 onSecondaryRateLimit: (_: number, options: { method: string; url: string }) => {
 console.warn(`Secondary rate limit: ${options.method} ${options.url}`)
 return false
 },
 },
 })
}

export async function fetchWithRetry<T>(
 fn: () => Promise<T>,
 retries = 3,
 delayMs = 1000
): Promise<T> {
 try {
 return await fn()
 } catch (err: unknown) {
 if (retries === 0) throw err
 const status = (err as { status?: number }).status
 if (status === 403 || status === 429) {
 await new Promise(r => setTimeout(r, delayMs))
 return fetchWithRetry(fn, retries - 1, delayMs * 2)
 }
 throw err
 }
}
