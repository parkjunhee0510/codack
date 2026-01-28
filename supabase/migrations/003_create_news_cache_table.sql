-- News cache table for GDELT API responses
-- Caches news articles per conflict with 1-hour TTL

CREATE TABLE IF NOT EXISTS news_cache (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  conflict_id UUID NOT NULL REFERENCES conflicts(id) ON DELETE CASCADE,
  articles JSONB NOT NULL DEFAULT '[]',
  fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  expires_at TIMESTAMPTZ NOT NULL DEFAULT (NOW() + INTERVAL '1 hour'),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT unique_conflict_cache UNIQUE (conflict_id)
);

-- Index for cache lookup by conflict_id
CREATE INDEX IF NOT EXISTS idx_news_cache_conflict_id ON news_cache(conflict_id);

-- Index for cache expiration queries
CREATE INDEX IF NOT EXISTS idx_news_cache_expires_at ON news_cache(expires_at);

-- Enable RLS
ALTER TABLE news_cache ENABLE ROW LEVEL SECURITY;

-- Allow read access to all users (public data)
CREATE POLICY "Allow public read access to news cache"
  ON news_cache
  FOR SELECT
  TO anon, authenticated
  USING (true);

-- Allow insert/update for service role (Edge Functions)
CREATE POLICY "Allow service role to manage news cache"
  ON news_cache
  FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Function to update updated_at timestamp
CREATE OR REPLACE FUNCTION update_news_cache_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger for auto-updating updated_at
CREATE TRIGGER trigger_news_cache_updated_at
  BEFORE UPDATE ON news_cache
  FOR EACH ROW
  EXECUTE FUNCTION update_news_cache_updated_at();

-- Comment on table
COMMENT ON TABLE news_cache IS 'Caches GDELT news articles per conflict with 1-hour TTL';
COMMENT ON COLUMN news_cache.articles IS 'JSONB array of NewsArticle objects';
COMMENT ON COLUMN news_cache.expires_at IS 'Cache expiration time (default: 1 hour from fetch)';
