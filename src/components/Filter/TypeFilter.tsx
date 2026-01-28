import type { ConflictType } from '../../types/conflict'

interface TypeFilterProps {
  selectedTypes: ConflictType[]
  onToggle: (type: ConflictType) => void
}

const CONFLICT_TYPES: ConflictType[] = [
  '영토',
  '영토/침공',
  '내전',
  '종교',
  '자원',
  '민족',
  '정치',
]

export function TypeFilter({ selectedTypes, onToggle }: TypeFilterProps) {
  return (
    <div className="filter-section">
      <h3 className="filter-section-title">분쟁 유형</h3>
      <div className="filter-options">
        {CONFLICT_TYPES.map((type) => (
          <button
            key={type}
            className={`filter-option ${
              selectedTypes.includes(type) ? 'filter-option--active' : ''
            }`}
            onClick={() => onToggle(type)}
          >
            <span
              className="filter-option-indicator"
              style={{ background: getTypeColor(type) }}
            />
            <span className="filter-option-label">{type}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

function getTypeColor(type: ConflictType): string {
  const colors: Record<ConflictType, string> = {
    '영토': '#e74c3c',
    '영토/침공': '#c0392b',
    '내전': '#9b59b6',
    '종교': '#3498db',
    '자원': '#f39c12',
    '민족': '#1abc9c',
    '정치': '#34495e',
  }
  return colors[type]
}
