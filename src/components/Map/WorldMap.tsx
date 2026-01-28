import { MapContainer, TileLayer } from 'react-leaflet'
import { useState } from 'react'
import type { LatLngBoundsExpression } from 'leaflet'
import type { Conflict } from '../../types/conflict'
import { ConflictMarker } from './ConflictMarker'
import { MapControls } from './MapControls'
import { HeatmapLayer } from './HeatmapLayer'
import 'leaflet/dist/leaflet.css'
import './WorldMap.css'

interface WorldMapProps {
  conflicts: Conflict[]
  onShowNews?: (conflict: Conflict) => void
  onShowDetail?: (conflict: Conflict) => void
  onEdit?: (conflict: Conflict) => void
  onDelete?: (id: string) => void
}

const MAP_CENTER: [number, number] = [25, 20]
const MAP_ZOOM = 4
const MIN_ZOOM = 2
const MAX_ZOOM = 10

const MAX_BOUNDS: LatLngBoundsExpression = [
  [-90, -180],
  [90, 180],
]

const DARK_TILE_URL =
  'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
const TILE_ATTRIBUTION =
  '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> &copy; <a href="https://carto.com/attributions">CARTO</a>'

export function WorldMap({ conflicts, onShowNews, onShowDetail, onEdit, onDelete }: WorldMapProps) {
  const [showHeatmap, setShowHeatmap] = useState(false)

  return (
    <div className="world-map">
      <MapContainer
        center={MAP_CENTER}
        zoom={MAP_ZOOM}
        minZoom={MIN_ZOOM}
        maxZoom={MAX_ZOOM}
        maxBounds={MAX_BOUNDS}
        maxBoundsViscosity={1.0}
        scrollWheelZoom={true}
        className="map-container"
      >
        <TileLayer
          url={DARK_TILE_URL}
          attribution={TILE_ATTRIBUTION}
          noWrap={true}
        />
        <HeatmapLayer conflicts={conflicts} visible={showHeatmap} />
        {!showHeatmap &&
          conflicts.map((conflict) => (
            <ConflictMarker
              key={conflict.id}
              conflict={conflict}
              onShowNews={onShowNews}
              onShowDetail={onShowDetail}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        <MapControls
          showHeatmap={showHeatmap}
          onToggleHeatmap={() => setShowHeatmap(!showHeatmap)}
        />
      </MapContainer>
    </div>
  )
}
