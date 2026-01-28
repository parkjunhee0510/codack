import type { Region } from '../../types/conflict'

interface RegionFilterProps {
  selectedRegions: Region[]
  onToggle: (region: Region) => void
}

const REGIONS: { value: Region; label: string }[] = [
  { value: '유럽', label: '유럽' },
  { value: '아시아', label: '아시아' },
  { value: '중동', label: '중동' },
  { value: '아프리카', label: '아프리카' },
  { value: '아메리카', label: '아메리카' },
  { value: '오세아니아', label: '오세아니아' },
]

export function RegionFilter({ selectedRegions, onToggle }: RegionFilterProps) {
  return (
    <div className="filter-section">
      <h3 className="filter-section-title">지역</h3>
      <div className="filter-options">
        {REGIONS.map(({ value, label }) => (
          <button
            key={value}
            className={`filter-option ${
              selectedRegions.includes(value) ? 'filter-option--active' : ''
            }`}
            onClick={() => onToggle(value)}
          >
            <span
              className="filter-option-indicator"
              style={{ background: '#4a90d9' }}
            />
            <span className="filter-option-label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
