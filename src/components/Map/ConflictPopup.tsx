import { Popup } from 'react-leaflet'
import type { Conflict } from '../../types/conflict'
import './ConflictPopup.css'

interface ConflictPopupProps {
  conflict: Conflict
  onShowNews?: (conflict: Conflict) => void
  onShowDetail?: (conflict: Conflict) => void
  onEdit?: (conflict: Conflict) => void
  onDelete?: (id: string) => void
}

function getIntensityLabel(intensity: string): string {
  const labels: Record<string, string> = {
    high: '높음',
    medium: '중간',
    low: '낮음',
  }
  return labels[intensity] || intensity
}

function formatDate(dateString: string): string {
  const date = new Date(dateString)
  return date.toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function ConflictPopup({ conflict, onShowNews, onShowDetail, onEdit, onDelete }: ConflictPopupProps) {
  const handleShowNews = () => {
    onShowNews?.(conflict)
  }

  const handleShowDetail = () => {
    onShowDetail?.(conflict)
  }

  const handleEdit = () => {
    onEdit?.(conflict)
  }

  const handleDelete = () => {
    if (window.confirm(`"${conflict.name}" 분쟁을 삭제하시겠습니까?`)) {
      onDelete?.(conflict.id)
    }
  }

  const showAdminActions = onEdit || onDelete

  return (
    <Popup className="conflict-popup" maxWidth={320} minWidth={280}>
      <div className="popup-content">
        <h3 className="popup-title">{conflict.name}</h3>

        <div className="popup-meta">
          <span className={`popup-status popup-status--${conflict.status}`}>
            {conflict.status}
          </span>
          <span
            className={`popup-intensity popup-intensity--${conflict.intensity}`}
          >
            {getIntensityLabel(conflict.intensity)}
          </span>
        </div>

        <div className="popup-info">
          <div className="popup-info-row">
            <span className="popup-label">유형</span>
            <span className="popup-value">{conflict.type}</span>
          </div>
          <div className="popup-info-row">
            <span className="popup-label">지역</span>
            <span className="popup-value">{conflict.region}</span>
          </div>
          <div className="popup-info-row">
            <span className="popup-label">시작</span>
            <span className="popup-value">{formatDate(conflict.startDate)}</span>
          </div>
          <div className="popup-info-row">
            <span className="popup-label">당사자</span>
            <span className="popup-value">{conflict.parties.join(', ')}</span>
          </div>
        </div>

        <p className="popup-description">{conflict.description}</p>

        <div className="popup-buttons">
          <button className="popup-detail-btn" onClick={handleShowDetail}>
            상세보기
          </button>
          <button className="popup-news-btn" onClick={handleShowNews}>
            뉴스
          </button>
        </div>

        {showAdminActions && (
          <div className="popup-actions">
            {onEdit && (
              <button className="popup-edit-btn" onClick={handleEdit}>
                수정
              </button>
            )}
            {onDelete && (
              <button className="popup-delete-btn" onClick={handleDelete}>
                삭제
              </button>
            )}
          </div>
        )}
      </div>
    </Popup>
  )
}
