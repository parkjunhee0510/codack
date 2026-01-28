import { useState } from 'react'
import type {
  FilterState,
  ConflictType,
  ConflictIntensity,
  Region,
} from '../../types/conflict'
import { TypeFilter } from './TypeFilter'
import { IntensityFilter } from './IntensityFilter'
import { RegionFilter } from './RegionFilter'
import './FilterPanel.css'

interface FilterPanelProps {
  filters: FilterState
  onToggleType: (type: ConflictType) => void
  onToggleIntensity: (intensity: ConflictIntensity) => void
  onToggleRegion: (region: Region) => void
  onReset: () => void
  hasActiveFilters: boolean
  totalCount: number
  filteredCount: number
}

export function FilterPanel({
  filters,
  onToggleType,
  onToggleIntensity,
  onToggleRegion,
  onReset,
  hasActiveFilters,
  totalCount,
  filteredCount,
}: FilterPanelProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <aside className={`filter-panel ${isOpen ? 'filter-panel--open' : ''}`}>
      <button
        className="filter-panel-toggle"
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? '필터 패널 닫기' : '필터 패널 열기'}
      >
        <span className="toggle-icon">{isOpen ? '<' : '>'}</span>
      </button>

      {isOpen && (
        <div className="filter-panel-content">
          <div className="filter-panel-header">
            <h2 className="filter-panel-title">필터</h2>
            <span className="filter-count">
              {filteredCount} / {totalCount}
            </span>
          </div>

          {hasActiveFilters && (
            <button className="filter-reset-btn" onClick={onReset}>
              필터 초기화
            </button>
          )}

          <div className="filter-sections">
            <TypeFilter
              selectedTypes={filters.types}
              onToggle={onToggleType}
            />
            <IntensityFilter
              selectedIntensities={filters.intensities}
              onToggle={onToggleIntensity}
            />
            <RegionFilter
              selectedRegions={filters.regions}
              onToggle={onToggleRegion}
            />
          </div>
        </div>
      )}
    </aside>
  )
}
