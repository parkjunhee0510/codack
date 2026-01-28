-- conflicts 테이블 생성
CREATE TABLE IF NOT EXISTS conflicts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  latitude DOUBLE PRECISION NOT NULL,
  longitude DOUBLE PRECISION NOT NULL,
  type TEXT NOT NULL,
  intensity TEXT NOT NULL CHECK (intensity IN ('high', 'medium', 'low')),
  start_date DATE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('진행중', '휴전', '긴장')),
  parties TEXT[] NOT NULL DEFAULT '{}',
  description TEXT NOT NULL,
  region TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- updated_at 자동 업데이트 트리거
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_conflicts_updated_at
  BEFORE UPDATE ON conflicts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 인덱스 생성
CREATE INDEX IF NOT EXISTS idx_conflicts_region ON conflicts(region);
CREATE INDEX IF NOT EXISTS idx_conflicts_intensity ON conflicts(intensity);
CREATE INDEX IF NOT EXISTS idx_conflicts_status ON conflicts(status);
CREATE INDEX IF NOT EXISTS idx_conflicts_type ON conflicts(type);

-- RLS 활성화
ALTER TABLE conflicts ENABLE ROW LEVEL SECURITY;

-- 모든 사용자가 읽기 가능
CREATE POLICY "Anyone can read conflicts"
  ON conflicts FOR SELECT
  USING (true);

-- 모든 사용자가 추가 가능 (필요시 인증 조건 추가)
CREATE POLICY "Anyone can insert conflicts"
  ON conflicts FOR INSERT
  WITH CHECK (true);

-- 모든 사용자가 삭제 가능 (필요시 인증 조건 추가)
CREATE POLICY "Anyone can delete conflicts"
  ON conflicts FOR DELETE
  USING (true);

-- Realtime 활성화
ALTER PUBLICATION supabase_realtime ADD TABLE conflicts;
