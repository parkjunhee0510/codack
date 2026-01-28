import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'
import { getCorsHeaders } from '../_shared/cors.ts'

interface NewsArticle {
  title: string
  url: string
  source: string
  publishedAt: string
  imageUrl?: string
}

interface GdeltArticle {
  title: string
  url: string
  source: string
  seendate: string
  socialimage?: string
}

interface GdeltResponse {
  articles?: GdeltArticle[]
}

interface RequestBody {
  conflictId: string
  conflictName: string
  forceRefresh?: boolean
}

interface CacheRow {
  id: string
  conflict_id: string
  articles: NewsArticle[]
  expires_at: string
  fetched_at: string
}

const CACHE_TTL_HOURS = 1
const GDELT_MAX_RECORDS = 10
const GDELT_TIMEOUT_MS = 10000
const MAX_BODY_SIZE = 1024
const MAX_CONFLICT_NAME_LENGTH = 200

const UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

Deno.serve(async (req) => {
  const origin = req.headers.get('origin')
  const corsHeaders = getCorsHeaders(origin)

  // Handle CORS preflight
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  // Only allow POST
  if (req.method !== 'POST') {
    return new Response(
      JSON.stringify({ error: 'Method not allowed' }),
      { status: 405, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  // Check content length
  const contentLength = req.headers.get('content-length')
  if (contentLength && parseInt(contentLength, 10) > MAX_BODY_SIZE) {
    return new Response(
      JSON.stringify({ error: 'Request body too large' }),
      { status: 413, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL')
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')

    if (!supabaseUrl || !supabaseServiceKey) {
      throw new Error('Missing Supabase environment variables')
    }

    const supabase = createClient(supabaseUrl, supabaseServiceKey)

    const body = await req.json()
    const { conflictId, conflictName, forceRefresh = false } = body as RequestBody

    // Validate required fields
    if (!conflictId || !conflictName) {
      return new Response(
        JSON.stringify({ error: 'conflictId and conflictName are required' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate UUID format
    if (!UUID_REGEX.test(conflictId)) {
      return new Response(
        JSON.stringify({ error: 'Invalid conflictId format' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Validate conflict name length
    if (conflictName.length > MAX_CONFLICT_NAME_LENGTH) {
      return new Response(
        JSON.stringify({ error: 'conflictName too long' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      )
    }

    // Check cache (unless force refresh)
    if (!forceRefresh) {
      const { data: cached } = await supabase
        .from('news_cache')
        .select('*')
        .eq('conflict_id', conflictId)
        .gt('expires_at', new Date().toISOString())
        .single<CacheRow>()

      if (cached) {
        return new Response(
          JSON.stringify({
            articles: cached.articles,
            fromCache: true,
            cachedAt: cached.fetched_at,
            expiresAt: cached.expires_at,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        )
      }
    }

    // Fetch from GDELT API
    const articles = await fetchGdeltNews(conflictName)

    // Calculate expiration
    const now = new Date()
    const expiresAt = new Date(now.getTime() + CACHE_TTL_HOURS * 60 * 60 * 1000)

    // Upsert cache
    await supabase
      .from('news_cache')
      .upsert(
        {
          conflict_id: conflictId,
          articles,
          fetched_at: now.toISOString(),
          expires_at: expiresAt.toISOString(),
        },
        { onConflict: 'conflict_id' }
      )

    return new Response(
      JSON.stringify({
        articles,
        fromCache: false,
        cachedAt: now.toISOString(),
        expiresAt: expiresAt.toISOString(),
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : 'Unknown error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    )
  }
})

async function fetchGdeltNews(query: string): Promise<NewsArticle[]> {
  const encodedQuery = encodeURIComponent(query)
  const gdeltUrl = `https://api.gdeltproject.org/api/v2/doc/doc?query=${encodedQuery}&mode=artlist&maxrecords=${GDELT_MAX_RECORDS}&format=json&sort=datedesc`

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), GDELT_TIMEOUT_MS)

  try {
    const response = await fetch(gdeltUrl, {
      headers: {
        'Accept': 'application/json',
      },
      signal: controller.signal,
    })

    if (!response.ok) {
      throw new Error(`GDELT API error: ${response.status}`)
    }

    const data: GdeltResponse = await response.json()

    if (!data.articles || data.articles.length === 0) {
      return []
    }

    return data.articles.map((article: GdeltArticle): NewsArticle => ({
      title: article.title,
      url: article.url,
      source: extractDomain(article.source || article.url),
      publishedAt: formatGdeltDate(article.seendate),
      imageUrl: article.socialimage || undefined,
    }))
  } finally {
    clearTimeout(timeoutId)
  }
}

function extractDomain(urlOrSource: string): string {
  try {
    if (urlOrSource.includes('://')) {
      const url = new URL(urlOrSource)
      return url.hostname.replace('www.', '')
    }
    return urlOrSource
  } catch {
    return urlOrSource
  }
}

function formatGdeltDate(dateStr: string): string {
  // GDELT date format: YYYYMMDDHHmmss
  if (!dateStr || dateStr.length < 8) return ''

  const year = dateStr.slice(0, 4)
  const month = dateStr.slice(4, 6)
  const day = dateStr.slice(6, 8)
  const hour = dateStr.slice(8, 10) || '00'
  const minute = dateStr.slice(10, 12) || '00'
  const second = dateStr.slice(12, 14) || '00'

  return `${year}-${month}-${day}T${hour}:${minute}:${second}Z`
}
