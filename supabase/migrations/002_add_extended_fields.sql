-- Add extended fields to conflicts table
ALTER TABLE conflicts
ADD COLUMN IF NOT EXISTS images TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS casualties JSONB DEFAULT NULL,
ADD COLUMN IF NOT EXISTS related_conflict_ids TEXT[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS wikipedia_url TEXT DEFAULT NULL;

-- Update conflicts with casualty data and related conflicts
-- Data sources: Wikipedia, UN OCHA, ACLED, various news sources (estimates as of 2024)

-- Ukraine War (Russia-Ukraine)
UPDATE conflicts SET
  casualties = '{"deaths": 500000, "injured": 800000, "displaced": 6500000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/러시아의_우크라이나_침공'
WHERE name LIKE '%우크라이나%' OR name LIKE '%러시아-우크라이나%';

-- Gaza Conflict (Israel-Palestine)
UPDATE conflicts SET
  casualties = '{"deaths": 45000, "injured": 90000, "displaced": 1900000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/2023년_이스라엘-하마스_전쟁'
WHERE name LIKE '%가자%' OR name LIKE '%이스라엘-팔레스타인%';

-- Syria Civil War
UPDATE conflicts SET
  casualties = '{"deaths": 500000, "injured": 1500000, "displaced": 13000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/시리아_내전'
WHERE name LIKE '%시리아%';

-- Yemen Civil War
UPDATE conflicts SET
  casualties = '{"deaths": 377000, "injured": 500000, "displaced": 4500000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/예멘_내전'
WHERE name LIKE '%예멘%';

-- Sudan Conflict
UPDATE conflicts SET
  casualties = '{"deaths": 15000, "injured": 30000, "displaced": 8000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/2023년_수단_분쟁'
WHERE name LIKE '%수단%' AND name NOT LIKE '%남수단%';

-- South Sudan
UPDATE conflicts SET
  casualties = '{"deaths": 400000, "injured": 200000, "displaced": 4300000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/남수단_내전'
WHERE name LIKE '%남수단%';

-- Myanmar Civil War
UPDATE conflicts SET
  casualties = '{"deaths": 50000, "injured": 100000, "displaced": 2600000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/미얀마_내전'
WHERE name LIKE '%미얀마%';

-- Ethiopia (Tigray)
UPDATE conflicts SET
  casualties = '{"deaths": 600000, "injured": 500000, "displaced": 2000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/티그라이_전쟁'
WHERE name LIKE '%에티오피아%' OR name LIKE '%티그레이%' OR name LIKE '%티그라이%';

-- DR Congo
UPDATE conflicts SET
  casualties = '{"deaths": 6000000, "injured": 2000000, "displaced": 5800000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/콩고_민주_공화국_분쟁'
WHERE name LIKE '%콩고%';

-- Afghanistan
UPDATE conflicts SET
  casualties = '{"deaths": 176000, "injured": 500000, "displaced": 6600000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/아프가니스탄_분쟁'
WHERE name LIKE '%아프가니스탄%';

-- Somalia
UPDATE conflicts SET
  casualties = '{"deaths": 500000, "injured": 300000, "displaced": 2900000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/소말리아_내전'
WHERE name LIKE '%소말리아%';

-- Nigeria (Boko Haram)
UPDATE conflicts SET
  casualties = '{"deaths": 350000, "injured": 200000, "displaced": 3200000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/보코_하람'
WHERE name LIKE '%나이지리아%' OR name LIKE '%보코하람%';

-- Mali
UPDATE conflicts SET
  casualties = '{"deaths": 12000, "injured": 20000, "displaced": 400000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/말리_내전'
WHERE name LIKE '%말리%';

-- Central African Republic
UPDATE conflicts SET
  casualties = '{"deaths": 10000, "injured": 30000, "displaced": 700000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/중앙아프리카_공화국_내전'
WHERE name LIKE '%중앙아프리카%';

-- Mozambique (Cabo Delgado)
UPDATE conflicts SET
  casualties = '{"deaths": 4500, "injured": 10000, "displaced": 950000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/카보델가두_분쟁'
WHERE name LIKE '%모잠비크%';

-- Libya
UPDATE conflicts SET
  casualties = '{"deaths": 50000, "injured": 100000, "displaced": 400000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/리비아_내전'
WHERE name LIKE '%리비아%';

-- Iraq
UPDATE conflicts SET
  casualties = '{"deaths": 300000, "injured": 500000, "displaced": 1200000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/이라크_내전'
WHERE name LIKE '%이라크%';

-- Sahel Region (Burkina Faso)
UPDATE conflicts SET
  casualties = '{"deaths": 8000, "injured": 15000, "displaced": 2000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/사헬_분쟁'
WHERE name LIKE '%사헬%' OR name LIKE '%부르키나%';

-- Cameroon (Anglophone Crisis)
UPDATE conflicts SET
  casualties = '{"deaths": 6000, "injured": 10000, "displaced": 700000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/영어권_카메룬_위기'
WHERE name LIKE '%카메룬%';

-- Kashmir
UPDATE conflicts SET
  casualties = '{"deaths": 70000, "injured": 100000, "displaced": 500000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/카슈미르_분쟁'
WHERE name LIKE '%카슈미르%';

-- Nagorno-Karabakh
UPDATE conflicts SET
  casualties = '{"deaths": 30000, "injured": 50000, "displaced": 150000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/나고르노카라바흐_분쟁'
WHERE name LIKE '%나고르노%' OR name LIKE '%카라바흐%';

-- Taiwan Strait
UPDATE conflicts SET
  casualties = '{"deaths": 0, "injured": 0, "displaced": 0}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/양안_관계'
WHERE name LIKE '%대만%' OR name LIKE '%타이완%';

-- Korean Peninsula
UPDATE conflicts SET
  casualties = '{"deaths": 0, "injured": 0, "displaced": 0}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/한반도_분단'
WHERE name LIKE '%한반도%' OR name LIKE '%남북%';

-- Haiti
UPDATE conflicts SET
  casualties = '{"deaths": 5000, "injured": 15000, "displaced": 300000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/아이티'
WHERE name LIKE '%아이티%';

-- Colombia
UPDATE conflicts SET
  casualties = '{"deaths": 260000, "injured": 100000, "displaced": 8000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/콜롬비아_분쟁'
WHERE name LIKE '%콜롬비아%';

-- Mexico (Drug War)
UPDATE conflicts SET
  casualties = '{"deaths": 350000, "injured": 200000, "displaced": 400000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/멕시코_마약_전쟁'
WHERE name LIKE '%멕시코%';

-- Venezuela
UPDATE conflicts SET
  casualties = '{"deaths": 5000, "injured": 10000, "displaced": 7000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/베네수엘라_위기'
WHERE name LIKE '%베네수엘라%';

-- Philippines (Mindanao)
UPDATE conflicts SET
  casualties = '{"deaths": 120000, "injured": 200000, "displaced": 400000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/모로_분쟁'
WHERE name LIKE '%필리핀%' OR name LIKE '%민다나오%';

-- Indonesia (Papua)
UPDATE conflicts SET
  casualties = '{"deaths": 100000, "injured": 50000, "displaced": 60000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/파푸아_분쟁'
WHERE name LIKE '%파푸아%' OR name LIKE '%인도네시아%';

-- Pakistan
UPDATE conflicts SET
  casualties = '{"deaths": 80000, "injured": 100000, "displaced": 3500000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/파키스탄_북서부_전쟁'
WHERE name LIKE '%파키스탄%' AND name NOT LIKE '%카슈미르%';

-- Lebanon
UPDATE conflicts SET
  casualties = '{"deaths": 3000, "injured": 15000, "displaced": 500000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/레바논'
WHERE name LIKE '%레바논%';

-- Xinjiang
UPDATE conflicts SET
  casualties = '{"deaths": 0, "injured": 0, "displaced": 1000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/신장_분쟁'
WHERE name LIKE '%신장%' OR name LIKE '%위구르%';

-- Tibet
UPDATE conflicts SET
  casualties = '{"deaths": 0, "injured": 0, "displaced": 150000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/티베트_독립_운동'
WHERE name LIKE '%티베트%';

-- Kurdish Conflict
UPDATE conflicts SET
  casualties = '{"deaths": 45000, "injured": 50000, "displaced": 1000000}',
  wikipedia_url = 'https://ko.wikipedia.org/wiki/쿠르드-터키_분쟁'
WHERE name LIKE '%쿠르드%';

-- Add related conflicts
-- Middle East conflicts
UPDATE conflicts SET related_conflict_ids = (
  SELECT ARRAY_AGG(id::text) FROM conflicts
  WHERE region = '중동' AND id != conflicts.id
  LIMIT 5
) WHERE region = '중동';

-- African conflicts
UPDATE conflicts SET related_conflict_ids = (
  SELECT ARRAY_AGG(id::text) FROM conflicts
  WHERE region = '아프리카' AND id != conflicts.id
  LIMIT 5
) WHERE region = '아프리카';
