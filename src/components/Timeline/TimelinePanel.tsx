import { useMemo } from 'react'
import type { Conflict } from '../../types/conflict'
import './TimelinePanel.css'

interface TimelinePanelProps {
  conflicts: Conflict[]
  onClose: () => void
  onSelectConflict: (conflict: Conflict) => void
}

const INTENSITY_COLORS = {
  high: 'var(--color-intensity-high)',
  medium: 'var(--color-intensity-medium)',
  low: 'var(--color-intensity-low)',
}

export function TimelinePanel({ conflicts, onClose, onSelectConflict }: TimelinePanelProps) {
  const sortedConflicts = useMemo(() => {
    return [...conflicts].sort((a, b) => {
      const dateA = new Date(a.startDate).getTime()
      const dateB = new Date(b.startDate).getTime()
      return dateB - dateA
    })
  }, [conflicts])

  const groupedByYear = useMemo(() => {
    const groups: Record<string, Conflict[]> = {}
    sortedConflicts.forEach((conflict) => {
      const year = new Date(conflict.startDate).getFullYear().toString()
      if (!groups[year]) {
        groups[year] = []
      }
      groups[year].push(conflict)
    })
    return Object.entries(groups).sort(([a], [b]) => Number(b) - Number(a))
  }, [sortedConflicts])

  const formatDate = (dateStr: string) => {
    const date = new Date(dateStr)
    return date.toLocaleDateString('ko-KR', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  return (
    <div className="timeline-panel">
      <div className="timeline-header">
        <h2 className="timeline-title">타임라인</h2>
        <button className="timeline-close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div className="timeline-content">
        {groupedByYear.map(([year, yearConflicts]) => (
          <div key={year} className="timeline-year-group">
            <div className="timeline-year">{year}</div>
            <div className="timeline-items">
              {yearConflicts.map((conflict) => (
                <button
                  key={conflict.id}
                  className="timeline-item"
                  onClick={() => onSelectConflict(conflict)}
                >
                  <div
                    className="timeline-dot"
                    style={{ backgroundColor: INTENSITY_COLORS[conflict.intensity] }}
                  />
                  <div className="timeline-item-content">
                    <div className="timeline-item-header">
                      <span className="timeline-item-name">{conflict.name}</span>
                      <span className="timeline-item-date">{formatDate(conflict.startDate)}</span>
                    </div>
                    <div className="timeline-item-meta">
                      <span className="timeline-item-type">{conflict.type}</span>
                      <span className="timeline-item-region">{conflict.region}</span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
