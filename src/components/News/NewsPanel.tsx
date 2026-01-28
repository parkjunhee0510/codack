import type { Conflict } from '../../types/conflict'
import type { NewsArticle } from '../../types/news'
import { useNews } from '../../hooks/useNews'
import './NewsPanel.css'

interface NewsPanelProps {
  conflict: Conflict
  onClose: () => void
}

export function NewsPanel({ conflict, onClose }: NewsPanelProps) {
  const { articles, isLoading, error, fromCache, refresh } = useNews(
    conflict.id,
    conflict.name
  )

  return (
    <aside className="news-panel">
      <div className="news-panel-header">
        <div className="news-panel-title-wrap">
          <h2 className="news-panel-title">{conflict.name}</h2>
          <div className="news-panel-meta">
            <span className="news-panel-subtitle">관련 뉴스</span>
            {fromCache && <span className="news-cache-badge">캐시됨</span>}
          </div>
        </div>
        <div className="news-panel-actions">
          <button
            className="news-refresh-btn"
            onClick={refresh}
            disabled={isLoading}
            aria-label="새로고침"
            title="새로고침"
          >
            <RefreshIcon />
          </button>
          <button className="news-panel-close" onClick={onClose} aria-label="닫기">
            X
          </button>
        </div>
      </div>

      <div className="news-panel-content">
        {isLoading && (
          <div className="news-loading">
            <div className="news-spinner" />
            <p>뉴스를 불러오는 중...</p>
          </div>
        )}

        {error && (
          <div className="news-error">
            <p>{error}</p>
            <button className="news-retry-btn" onClick={refresh}>
              다시 시도
            </button>
            <a
              href={`https://news.google.com/search?q=${encodeURIComponent(conflict.name)}&hl=ko&gl=KR`}
              target="_blank"
              rel="noopener noreferrer"
              className="news-error-link"
            >
              Google 뉴스에서 직접 검색하기
            </a>
          </div>
        )}

        {!isLoading && !error && articles.length === 0 && (
          <div className="news-empty">관련 뉴스가 없습니다</div>
        )}

        {!isLoading && !error && articles.length > 0 && (
          <ul className="news-list">
            {articles.map((article, index) => (
              <NewsItem key={`${article.url}-${index}`} article={article} />
            ))}
          </ul>
        )}
      </div>

      <div className="news-panel-footer">
        <a
          href={`https://news.google.com/search?q=${encodeURIComponent(conflict.name)}&hl=ko&gl=KR`}
          target="_blank"
          rel="noopener noreferrer"
          className="news-more-link"
        >
          Google 뉴스에서 더 보기
        </a>
      </div>
    </aside>
  )
}

interface NewsItemProps {
  article: NewsArticle
}

function NewsItem({ article }: NewsItemProps) {
  const formattedDate = formatDate(article.publishedAt)

  return (
    <li className="news-item">
      <a
        href={article.url}
        target="_blank"
        rel="noopener noreferrer"
        className="news-link"
      >
        <h3 className="news-item-title">{article.title}</h3>
        <div className="news-item-meta">
          <span className="news-item-source">{article.source}</span>
          <span className="news-item-date">{formattedDate}</span>
        </div>
      </a>
    </li>
  )
}

function RefreshIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M21 2v6h-6" />
      <path d="M3 12a9 9 0 0 1 15-6.7L21 8" />
      <path d="M3 22v-6h6" />
      <path d="M21 12a9 9 0 0 1-15 6.7L3 16" />
    </svg>
  )
}

function formatDate(dateString: string): string {
  if (!dateString) return ''

  const date = new Date(dateString)
  if (isNaN(date.getTime())) return ''

  const now = new Date()
  const diff = now.getTime() - date.getTime()
  const hours = Math.floor(diff / (1000 * 60 * 60))
  const days = Math.floor(hours / 24)

  if (hours < 1) return '방금 전'
  if (hours < 24) return `${hours}시간 전`
  if (days < 7) return `${days}일 전`

  return date.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
  })
}
