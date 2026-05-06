# Git Realm 🏰✨

A living RPG kingdom built from your GitHub commit history + community contributions! Each commit becomes a hero in the legend, and the pixel wall visualizes your development journey.

![Hero Banner](https://github.com/govindtank/git-realm/raw/main/public/hero.png)

> _"Every commit is a deed etched into the kingdom's chronicles."_

## 🎮 Features

- **Living Kingdom**: Your commits transform into heroes, villages, and castles
- **Pixel Wall**: Real-time visualization of your project's growth across multiple branches
- **Community Contributions**: Watch strangers' commits join your realm as NPC allies
- **Leaderboards**: Track most prolific contributors (and yourself)
- **RPG Mechanics**: Each branch is a faction vying for glory in the kingdom

## 🚀 Quick Start

### Local Development

1. Clone the repository:
```bash
git clone https://github.com/govindtank/git-realm.git
cd git-realm
npm install
```

2. Copy and configure environment variables:
```bash
cp .env.local.example .env.local
# Edit .env.local with your credentials
```

3. Set up required services (see [Architecture](#architecture) below):
   - **GitHub OAuth App**: Create at GitHub → Settings → Developers → New OAuth App
   - **Supabase**: Database for kingdom state and pixel events
   - **Upstash Redis**: Cache layer and background job scheduler (QStash)

4. Start development server:
```bash
npm run dev
```

### Production Deployment

This project deploys to Vercel with zero config:

1. Push code to GitHub if you haven't already
2. Import your repo to [Vercel](https://vercel.com/new)
3. Add environment variables in the Vercel dashboard
4. Set `NEXTAUTH_URL` to your production domain
5. Update your GitHub OAuth App callback URL to production

## 🏗️ Architecture

```
┌─────────────┐     ┌──────────┐     ┌─────────┐
│   User      │────▶│  Next.js │────▶│ Supabase│
└─────────────┘     │  App     │◀────│ DB      │
                     └──────────┘         ↑
                            ▲              |
                            │              | pixel_events
                     ┌────────────┐        |
                     │ Upstash    │◀───────┤ (realtime)
                     │ Redis      │        |
                     └────────────┘        |
                        QStash cron ───────┘
```

- **Kingdom sync**: On-demand + QStash cron every 6 hours
- **State management**: Supabase Postgres (source of truth) + Redis (hot cache)
- **Realtime updates**: Supabase Realtime broadcasts pixel changes to all subscribers
- **Decay mechanics**: Applied server-side on state read/sync
- **Leaderboards**: Redis sorted sets, rebuilt from Postgres on cache miss

## 🗺️ Technology Stack

- **Framework**: [Next.js](https://nextjs.org/) (React 19)
- **Styling**: [Tailwind CSS](https://tailwindcss.com/)
- **Game Engine**: [Pixi.js](https://pixijs.com/) for pixel art rendering
- **Database**: [Supabase](https://supabase.com/) (PostgreSQL + Realtime)
- **Cache & Jobs**: [Upstash Redis](https://upstash.com/) with [QStash](https://qstash.upstash.com/)
- **Authentication**: [NextAuth.js](https://next-auth.js.org/) (GitHub OAuth)
- **Serverless Assets**: [@vercel/og](https://vercel.com/docs/concepts/functions/serverless-assets) for avatar generation
- **Type Safety**: TypeScript with Zod validation

## 📖 Setup Guide

### Prerequisites

- Node.js 20+ and npm/pnpm
- A GitHub account (for OAuth)
- Supabase account
- Upstash/Redis account

### Step-by-Step Configuration

#### 1. GitHub OAuth App

1. Go to [GitHub Settings → Developers](https://github.com/settings/developers)
2. Click **New OAuth App**
3. Fill in:
   - Application name: `Git Realm`
   - Homepage URL: `http://localhost:3000` (or your domain)
   - Authorization callback URL: `http://localhost:3000/api/auth/callback/github`
4. Copy the **Client ID** and generate a **Client Secret**

#### 2. Supabase Setup

1. Create account at [supabase.com](https://supabase.com)
2. New project → choose database name (e.g., `git-realm-db`)
3. In SQL Editor, run: `supabase/migrations/001_initial.sql`
4. Go to Database → Replication → Enable realtime on `pixel_events`
5. Get connection string and anon key from Project Settings

#### 3. Upstash Configuration

1. Create account at [upstash.com](https://upstash.com)
2. New Redis database (QStash) → get REST URL, restore token
3. For QStash API key: create project in QStash dashboard and get credentials

#### 4. Environment Variables

```bash
cp .env.local.example .env.local
# Edit .env.local:
#   - GITHUB_OAUTH_CLIENT_ID=your_github_client_id
#   - GITHUB_OAUTH_SECRET=your_generated_secret (if using OAuth app)
#   - SUPABASE_URL=https://xyz.supabase.co
#   - SUPABASE_ANON_KEY=your_anon_key
#   - UPSTASH_REDIS_REST_URL=your_redis_url
#   - UPSTASH_REDIS_REST_TOKEN=your_restore_token
#   - QSTASH_API_KEY=your_qstash_api_key
```

### 🎨 Customization

Change the kingdom's theme and mechanics:

```js
// src/config/kingdom.ts
export const kingdomConfig = {
  name: "Your Kingdom Name",
  heroPrefix: "Hero ",        // "Hero Alice" commit prefix
  villagePrefix: "Village ",   // Village names on new branches
  castleThreshold: 100,       // Commits to become castle
  decayRate: 0.5,             // Decay percentage per sync
}
```

### 🧪 Testing

```bash
npm run dev          # Start development server
npm run build        # Production build
npm start            # Start production server
npm run lint         # ESLint check
tsc --noEmit         # TypeScript check
```

## 🌐 Deployment Checklist

- [ ] Push code to GitHub
- [ ] Import repo to Vercel ([vercel.com/new](https://vercel.com/new))
- [ ] Add environment variables in Vercel dashboard:
  - `GITHUB_OAUTH_CLIENT_ID`
  - `GITHUB_OAUTH_SECRET` (or use session storage for dev)
  - `SUPABASE_URL`
  - `SUPABASE_ANON_KEY`
  - `UPSTASH_REDIS_REST_URL`
  - `UPSTASH_REDIS_REST_TOKEN`
  - `QSTASH_API_KEY`
- [ ] Update `NEXTAUTH_URL` to your production domain
- [ ] Update GitHub OAuth App callback URL to production
- [ ] Deploy Supabase edge function if needed

## 🤝 Contributing

1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open Pull Request

## 📝 License

This project is licensed under the MIT License.

## 💬 Community

- [GitHub Discussions](https://github.com/govindtank/git-realm/discussions) - Ask questions, suggest features
- Join the Discord for live development updates!

---

_"In this kingdom, every commit writes legend."_
