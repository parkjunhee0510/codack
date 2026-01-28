import { useState, useEffect } from 'react'
import type { Conflict } from '../../types/conflict'
import './ConflictDetailPanel.css'

interface ConflictDetailPanelProps {
  conflict: Conflict
  allConflicts: Conflict[]
  onClose: () => void
  onSelectConflict: (conflict: Conflict) => void
}

interface WikipediaData {
  extract?: string
  thumbnail?: string
  url?: string
}

const INTENSITY_LABELS: Record<string, string> = {
  high: '높음',
  medium: '중간',
  low: '낮음',
}

export function ConflictDetailPanel({
  conflict,
  allConflicts,
  onClose,
  onSelectConflict,
}: ConflictDetailPanelProps) {
  const [wikiData, setWikiData] = useState<WikipediaData | null>(null)
  const [wikiLoading, setWikiLoading] = useState(false)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  const relatedConflicts = conflict.relatedConflictIds
    ? allConflicts.filter((c) => conflict.relatedConflictIds?.includes(c.id))
    : []

  useEffect(() => {
    const fetchWikipedia = async () => {
      setWikiLoading(true)
      try {
        const searchTerm = encodeURIComponent(conflict.name)
        const response = await fetch(
          `https://ko.wikipedia.org/api/rest_v1/page/summary/${searchTerm}`
        )
        if (response.ok) {
          const data = await response.json()
          setWikiData({
            extract: data.extract,
            thumbnail: data.thumbnail?.source,
            url: data.content_urls?.desktop?.page,
          })
        }
      } catch {
        // Wikipedia fetch failed, ignore
      } finally {
        setWikiLoading(false)
      }
    }

    fetchWikipedia()
  }, [conflict.name])

  const formatNumber = (num?: number) => {
    if (num === undefined) return '-'
    return num.toLocaleString('ko-KR')
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    })
  }

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <div className="detail-title-wrap">
          <h2 className="detail-title">{conflict.name}</h2>
          <div className="detail-badges">
            <span className={`detail-badge detail-badge--${conflict.intensity}`}>
              {INTENSITY_LABELS[conflict.intensity]}
            </span>
            <span className="detail-badge">{conflict.status}</span>
            <span className="detail-badge">{conflict.type}</span>
          </div>
        </div>
        <button className="detail-close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div className="detail-content">
        {/* Image Gallery */}
        {conflict.images && conflict.images.length > 0 && (
          <div className="detail-section">
            <h3 className="detail-section-title">이미지</h3>
            <div className="detail-gallery">
              <img
                src={conflict.images[activeImageIndex]}
                alt={`${conflict.name} ${activeImageIndex + 1}`}
                className="detail-gallery-main"
              />
              {conflict.images.length > 1 && (
                <div className="detail-gallery-thumbs">
                  {conflict.images.map((img, idx) => (
                    <button
                      key={idx}
                      className={`detail-gallery-thumb ${idx === activeImageIndex ? 'active' : ''}`}
                      onClick={() => setActiveImageIndex(idx)}
                    >
                      <img src={img} alt={`썸네일 ${idx + 1}`} />
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Wikipedia Image (fallback) */}
        {!conflict.images && wikiData?.thumbnail && (
          <div className="detail-section">
            <img
              src={wikiData.thumbnail}
              alt={conflict.name}
              className="detail-wiki-image"
            />
          </div>
        )}

        {/* Basic Info */}
        <div className="detail-section">
          <h3 className="detail-section-title">기본 정보</h3>
          <div className="detail-info-grid">
            <div className="detail-info-item">
              <span className="detail-info-label">지역</span>
              <span className="detail-info-value">{conflict.region}</span>
            </div>
            <div className="detail-info-item">
              <span className="detail-info-label">시작일</span>
              <span className="detail-info-value">{formatDate(conflict.startDate)}</span>
            </div>
            <div className="detail-info-item">
              <span className="detail-info-label">당사자</span>
              <span className="detail-info-value">{conflict.parties.join(', ')}</span>
            </div>
            <div className="detail-info-item">
              <span className="detail-info-label">좌표</span>
              <span className="detail-info-value">
                {conflict.coordinates[0].toFixed(2)}, {conflict.coordinates[1].toFixed(2)}
              </span>
            </div>
          </div>
        </div>

        {/* Casualties */}
        {conflict.casualties && (
          <div className="detail-section">
            <h3 className="detail-section-title">피해 현황</h3>
            <div className="detail-casualties">
              <div className="casualty-item casualty-item--deaths">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
                </svg>
                <span className="casualty-value">{formatNumber(conflict.casualties.deaths)}</span>
                <span className="casualty-label">사망</span>
              </div>
              <div className="casualty-item casualty-item--injured">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zm-7 3c1.93 0 3.5 1.57 3.5 3.5S13.93 13 12 13s-3.5-1.57-3.5-3.5S10.07 6 12 6zm7 13H5v-.23c0-.62.28-1.2.76-1.58C7.47 15.82 9.64 15 12 15s4.53.82 6.24 2.19c.48.38.76.97.76 1.58V19z"/>
                </svg>
                <span className="casualty-value">{formatNumber(conflict.casualties.injured)}</span>
                <span className="casualty-label">부상</span>
              </div>
              <div className="casualty-item casualty-item--displaced">
                <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor">
                  <path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/>
                </svg>
                <span className="casualty-value">{formatNumber(conflict.casualties.displaced)}</span>
                <span className="casualty-label">난민</span>
              </div>
            </div>
          </div>
        )}

        {/* Description */}
        <div className="detail-section">
          <h3 className="detail-section-title">설명</h3>
          <p className="detail-description">{conflict.description}</p>
        </div>

        {/* Wikipedia */}
        <div className="detail-section">
          <h3 className="detail-section-title">
            위키피디아
            {wikiLoading && <span className="detail-loading">로딩중...</span>}
          </h3>
          {wikiData?.extract ? (
            <div className="detail-wiki">
              <p className="detail-wiki-extract">{wikiData.extract}</p>
              {wikiData.url && (
                <a
                  href={wikiData.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="detail-wiki-link"
                >
                  위키피디아에서 더 보기
                </a>
              )}
            </div>
          ) : (
            !wikiLoading && (
              <p className="detail-wiki-empty">위키피디아 정보를 찾을 수 없습니다.</p>
            )
          )}
        </div>

        {/* Related Conflicts */}
        {relatedConflicts.length > 0 && (
          <div className="detail-section">
            <h3 className="detail-section-title">관련 분쟁</h3>
            <div className="detail-related">
              {relatedConflicts.map((related) => (
                <button
                  key={related.id}
                  className="detail-related-item"
                  onClick={() => onSelectConflict(related)}
                >
                  <span
                    className="detail-related-dot"
                    style={{
                      backgroundColor:
                        related.intensity === 'high'
                          ? 'var(--color-intensity-high)'
                          : related.intensity === 'medium'
                          ? 'var(--color-intensity-medium)'
                          : 'var(--color-intensity-low)',
                    }}
                  />
                  <span className="detail-related-name">{related.name}</span>
                  <span className="detail-related-region">{related.region}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* External Links */}
        <div className="detail-section">
          <h3 className="detail-section-title">외부 링크</h3>
          <div className="detail-links">
            <a
              href={`https://www.google.com/search?q=${encodeURIComponent(conflict.name + ' 분쟁')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="detail-link"
            >
              Google 검색
            </a>
            <a
              href={`https://news.google.com/search?q=${encodeURIComponent(conflict.name)}&hl=ko`}
              target="_blank"
              rel="noopener noreferrer"
              className="detail-link"
            >
              뉴스 검색
            </a>
            {conflict.wikipediaUrl && (
              <a
                href={conflict.wikipediaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="detail-link"
              >
                위키피디아
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
