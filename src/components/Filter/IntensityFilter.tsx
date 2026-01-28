import type { ConflictIntensity } from '../../types/conflict'

interface IntensityFilterProps {
  selectedIntensities: ConflictIntensity[]
  onToggle: (intensity: ConflictIntensity) => void
}

const INTENSITIES: { value: ConflictIntensity; label: string; color: string }[] = [
  { value: 'high', label: '높음', color: '#e74c3c' },
  { value: 'medium', label: '중간', color: '#f39c12' },
  { value: 'low', label: '낮음', color: '#27ae60' },
]

export function IntensityFilter({
  selectedIntensities,
  onToggle,
}: IntensityFilterProps) {
  return (
    <div className="filter-section">
      <h3 className="filter-section-title">분쟁 강도</h3>
      <div className="filter-options">
        {INTENSITIES.map(({ value, label, color }) => (
          <button
            key={value}
            className={`filter-option ${
              selectedIntensities.includes(value) ? 'filter-option--active' : ''
            }`}
            onClick={() => onToggle(value)}
          >
            <span
              className="filter-option-indicator"
              style={{ background: color }}
            />
            <span className="filter-option-label">{label}</span>
          </button>
        ))}
      </div>
    </div>
  )
}
