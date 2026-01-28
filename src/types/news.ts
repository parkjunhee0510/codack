export interface NewsArticle {
  title: string
  url: string
  source: string
  publishedAt: string
  imageUrl?: string
}

export interface NewsResponse {
  articles: NewsArticle[]
  fromCache: boolean
  cachedAt: string
  expiresAt: string
}

export interface UseNewsResult {
  articles: NewsArticle[]
  isLoading: boolean
  error: string | null
  fromCache: boolean
  refresh: () => Promise<void>
}
