import { useState, useEffect, useCallback, useRef } from 'react'
import { supabase } from '../lib/supabase'
import type { NewsArticle, NewsResponse, UseNewsResult } from '../types/news'

export function useNews(conflictId: string, conflictName: string): UseNewsResult {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [fromCache, setFromCache] = useState(false)
  const isMountedRef = useRef(true)

  const fetchNews = useCallback(async (forceRefresh = false) => {
    setIsLoading(true)
    setError(null)

    try {
      const { data, error: invokeError } = await supabase.functions.invoke<NewsResponse>(
        'fetch-news',
        {
          body: {
            conflictId,
            conflictName,
            forceRefresh,
          },
        }
      )

      if (!isMountedRef.current) return

      if (invokeError) {
        throw new Error(invokeError.message)
      }

      if (!data) {
        throw new Error('No data received from server')
      }

      setArticles(data.articles)
      setFromCache(data.fromCache)
    } catch (err) {
      if (!isMountedRef.current) return
      const message = err instanceof Error ? err.message : 'Failed to fetch news'
      setError(message)
      setArticles([])
    } finally {
      if (isMountedRef.current) {
        setIsLoading(false)
      }
    }
  }, [conflictId, conflictName])

  useEffect(() => {
    isMountedRef.current = true
    fetchNews()

    return () => {
      isMountedRef.current = false
    }
  }, [fetchNews])

  const refresh = useCallback(async () => {
    await fetchNews(true)
  }, [fetchNews])

  return {
    articles,
    isLoading,
    error,
    fromCache,
    refresh,
  }
}
