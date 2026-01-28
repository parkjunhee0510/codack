import { CircleMarker } from 'react-leaflet'
import type { Conflict } from '../../types/conflict'
import { ConflictPopup } from './ConflictPopup'

interface ConflictMarkerProps {
  conflict: Conflict
  onShowNews?: (conflict: Conflict) => void
  onShowDetail?: (conflict: Conflict) => void
  onEdit?: (conflict: Conflict) => void
  onDelete?: (id: string) => void
}

function getMarkerColor(intensity: string): string {
  const colors: Record<string, string> = {
    high: '#e74c3c',
    medium: '#f39c12',
    low: '#27ae60',
  }
  return colors[intensity] || '#3498db'
}

function getMarkerRadius(intensity: string): number {
  const sizes: Record<string, number> = {
    high: 12,
    medium: 10,
    low: 8,
  }
  return sizes[intensity] || 8
}

export function ConflictMarker({ conflict, onShowNews, onShowDetail, onEdit, onDelete }: ConflictMarkerProps) {
  const color = getMarkerColor(conflict.intensity)
  const radius = getMarkerRadius(conflict.intensity)

  return (
    <>
      <CircleMarker
        center={conflict.coordinates}
        radius={15}
        pathOptions={{
          color: 'transparent',
          fillColor: 'transparent',
          fillOpacity: 0,
          weight: 0,
        }}
      >
        <ConflictPopup
          conflict={conflict}
          onShowNews={onShowNews}
          onShowDetail={onShowDetail}
          onEdit={onEdit}
          onDelete={onDelete}
        />
      </CircleMarker>
      <CircleMarker
        center={conflict.coordinates}
        radius={radius}
        pathOptions={{
          color: color,
          fillColor: color,
          fillOpacity: 0.6,
          weight: 2,
          opacity: 0.9,
        }}
        interactive={false}
      />
    </>
  )
}
