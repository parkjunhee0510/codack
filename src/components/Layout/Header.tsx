import { SearchBar } from '../Search/SearchBar'
import { ExportButton } from '../Export/ExportButton'
import type { Conflict } from '../../types/conflict'
import './Header.css'

interface HeaderProps {
  isAdmin: boolean
  conflicts: Conflict[]
  onAddClick: () => void
  onLoginClick: () => void
  onLogoutClick: () => void
  onSearch: (query: string) => void
  onStatsClick: () => void
  onTimelineClick: () => void
}

export function Header({
  isAdmin,
  conflicts,
  onAddClick,
  onLoginClick,
  onLogoutClick,
  onSearch,
  onStatsClick,
  onTimelineClick,
}: HeaderProps) {
  return (
    <header className="header">
      <div className="header-content">
        <h1 className="header-title">세계 분쟁지역 지도</h1>
        <p className="header-subtitle">World Conflict Zones</p>
      </div>

      <div className="header-center">
        <SearchBar onSearch={onSearch} />
        <button className="header-tool-btn" onClick={onStatsClick} title="통계">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
            <path d="M19 3H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2V5c0-1.1-.9-2-2-2zM9 17H7v-7h2v7zm4 0h-2V7h2v10zm4 0h-2v-4h2v4z"/>
          </svg>
          <span>통계</span>
        </button>
        <button className="header-tool-btn" onClick={onTimelineClick} title="타임라인">
          <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
            <path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/>
          </svg>
          <span>타임라인</span>
        </button>
        <ExportButton conflicts={conflicts} />
      </div>

      <div className="header-actions">
        {isAdmin && (
          <button className="header-add-btn" onClick={onAddClick}>
            + 분쟁 추가
          </button>
        )}
        {isAdmin ? (
          <button className="header-auth-btn header-auth-btn--logout" onClick={onLogoutClick}>
            로그아웃
          </button>
        ) : (
          <button className="header-auth-btn" onClick={onLoginClick}>
            관리자
          </button>
        )}
      </div>
    </header>
  )
}
