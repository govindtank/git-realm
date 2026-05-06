-- =========================================================
-- USERS
-- =========================================================
CREATE TABLE users (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 github_id BIGINT UNIQUE NOT NULL,
 login TEXT NOT NULL,
 name TEXT,
 avatar_url TEXT,
 location TEXT,
 country_code TEXT, -- e.g. 'IN', 'US', 'DE'
 primary_lang TEXT, -- most-committed language
 orgs TEXT[], -- GitHub org slugs
 total_commits INT DEFAULT 0,
 streak_days INT DEFAULT 0,
 last_commit_at TIMESTAMPTZ,
 kingdom_health SMALLINT DEFAULT 100, -- 0–100
 xp INT DEFAULT 0,
 rank TEXT DEFAULT 'settler',
 created_at TIMESTAMPTZ DEFAULT NOW(),
 synced_at TIMESTAMPTZ
);

-- =========================================================
-- REPO SNAPSHOTS
-- =========================================================
CREATE TABLE repo_snapshots (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID REFERENCES users(id) ON DELETE CASCADE,
 repo_name TEXT NOT NULL,
 language TEXT,
 commit_count INT DEFAULT 0,
 pr_merged INT DEFAULT 0,
 pr_open INT DEFAULT 0,
 stars INT DEFAULT 0,
 forks INT DEFAULT 0,
 last_pushed TIMESTAMPTZ,
 synced_at TIMESTAMPTZ DEFAULT NOW(),
 UNIQUE(user_id, repo_name)
);

-- =========================================================
-- KINGDOM STATE
-- =========================================================
CREATE TABLE kingdom_state (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID UNIQUE REFERENCES users(id) ON DELETE CASCADE,
 districts JSONB NOT NULL DEFAULT '{}',
 -- {
 -- "dart": {"level":3,"tile":"jungle","buildings":["farm","barracks","granary"]},
 -- "python": {"level":1,"tile":"plains","buildings":["farm"],"lastActivity":"2024-..."}
 -- }
 castle_hp SMALLINT DEFAULT 100,
 unlocked_structures TEXT[] DEFAULT '{}',
 active_flags TEXT[] DEFAULT '{}', -- from merged PRs (max 10)
 ruins JSONB DEFAULT '[]', -- stale PR IDs
 updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- =========================================================
-- BADGES
-- =========================================================
CREATE TABLE user_badges (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 user_id UUID REFERENCES users(id) ON DELETE CASCADE,
 badge_id TEXT NOT NULL,
 earned_at TIMESTAMPTZ DEFAULT NOW(),
 UNIQUE(user_id, badge_id)
);

-- =========================================================
-- PIXEL WALLS
-- =========================================================
CREATE TABLE pixel_walls (
 id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 wall_type TEXT NOT NULL, -- 'org' | 'country' | 'language'
 wall_key TEXT NOT NULL, -- e.g. 'vercel' | 'IN' | 'rust'
 width INT DEFAULT 512,
 height INT DEFAULT 512,
 created_at TIMESTAMPTZ DEFAULT NOW(),
 UNIQUE(wall_type, wall_key)
);

-- =========================================================
-- PIXEL EVENTS (append-only log)
-- =========================================================
CREATE TABLE pixel_events (
 id BIGSERIAL PRIMARY KEY,
 wall_id UUID REFERENCES pixel_walls(id) ON DELETE CASCADE,
 x SMALLINT NOT NULL,
 y SMALLINT NOT NULL,
 color CHAR(7) NOT NULL, -- '#7F77DD'
 user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 placed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Supabase Realtime on pixel_events
ALTER TABLE pixel_events REPLICA IDENTITY FULL;

-- =========================================================
-- PIXEL WALL STATE (materialised current pixel per coordinate)
-- =========================================================
CREATE TABLE pixel_wall_state (
 wall_id UUID REFERENCES pixel_walls(id) ON DELETE CASCADE,
 x SMALLINT NOT NULL,
 y SMALLINT NOT NULL,
 color CHAR(7) NOT NULL,
 user_id UUID REFERENCES users(id) ON DELETE SET NULL,
 placed_at TIMESTAMPTZ DEFAULT NOW(),
 PRIMARY KEY (wall_id, x, y)
);

-- =========================================================
-- ROW LEVEL SECURITY
-- =========================================================
ALTER TABLE pixel_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE pixel_wall_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE kingdom_state ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_badges ENABLE ROW LEVEL SECURITY;

CREATE POLICY "public read pixel_events"
 ON pixel_events FOR SELECT USING (true);

CREATE POLICY "public read pixel_wall_state"
 ON pixel_wall_state FOR SELECT USING (true);

CREATE POLICY "public read users"
 ON users FOR SELECT USING (true);

CREATE POLICY "own user write"
 ON users FOR UPDATE
 USING (auth.uid()::text = id::text);

CREATE POLICY "pixel insert own"
 ON pixel_events FOR INSERT
 WITH CHECK (auth.uid()::text = user_id::text);

CREATE POLICY "service role bypass"
 ON kingdom_state USING (true) WITH CHECK (true);

-- =========================================================
-- INDEXES
-- =========================================================
CREATE INDEX idx_pixel_events_wall_id ON pixel_events(wall_id);
CREATE INDEX idx_pixel_events_placed_at ON pixel_events(placed_at DESC);
CREATE INDEX idx_repo_snapshots_user_id ON repo_snapshots(user_id);
CREATE INDEX idx_users_country_code ON users(country_code);
CREATE INDEX idx_users_primary_lang ON users(primary_lang);
CREATE INDEX idx_users_xp ON users(xp DESC);
