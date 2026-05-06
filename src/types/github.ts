export interface GitHubRepo {
 name: string
 language: string | null
 stargazers_count: number
 forks_count: number
 pushed_at: string
 open_issues_count: number
}

export interface GitHubCommit {
 sha: string
 commit: { author: { date: string } }
}

export interface GitHubPR {
 id: number
 number: number
 title: string
 state: 'open' | 'closed'
 merged_at: string | null
 updated_at: string
}

export interface GitHubOrg {
 login: string
 avatar_url: string
}

export interface NormalisedGitHubData {
 repos: GitHubRepo[]
 commitsByRepo: Record<string, GitHubCommit[]>
 prsByRepo: Record<string, GitHubPR[]>
 orgs: GitHubOrg[]
 totalCommits: number
 streakDays: number
 lastCommitAt: string | null
 primaryLang: string | null
}
