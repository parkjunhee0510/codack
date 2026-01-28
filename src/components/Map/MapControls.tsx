import { useMap, useMapEvents } from 'react-leaflet'
import { useState, useEffect, useRef } from 'react'
import L from 'leaflet'
import './MapControls.css'

type LayerType = 'dark' | 'satellite' | 'terrain'

interface LayerConfig {
  name: string
  url: string
  attribution: string
}

const LAYERS: Record<LayerType, LayerConfig> = {
  dark: {
    name: '기본',
    url: 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png',
    attribution: '&copy; OpenStreetMap &copy; CARTO',
  },
  satellite: {
    name: '위성',
    url: 'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
    attribution: '&copy; Esri &copy; Maxar',
  },
  terrain: {
    name: '지형',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenTopoMap',
  },
}

interface Point {
  lat: number
  lng: number
}

interface MapControlsProps {
  showHeatmap: boolean
  onToggleHeatmap: () => void
}

export function MapControls({ showHeatmap, onToggleHeatmap }: MapControlsProps) {
  const map = useMap()

  // Layer control state
  const [activeLayer, setActiveLayer] = useState<LayerType>('dark')
  const [currentTileLayer, setCurrentTileLayer] = useState<L.TileLayer | null>(null)

  // Distance measure state
  const [isMeasuring, setIsMeasuring] = useState(false)
  const [points, setPoints] = useState<Point[]>([])
  const [markers, setMarkers] = useState<L.CircleMarker[]>([])
  const [polyline, setPolyline] = useState<L.Polyline | null>(null)
  const [distance, setDistance] = useState<number | null>(null)

  const containerRef = useRef<HTMLDivElement>(null)

  // Prevent map interactions when clicking on controls
  useEffect(() => {
    if (containerRef.current) {
      L.DomEvent.disableClickPropagation(containerRef.current)
      L.DomEvent.disableScrollPropagation(containerRef.current)
    }
  }, [])

  const handleLayerChange = (layerType: LayerType) => {
    if (layerType === activeLayer) return

    const layer = LAYERS[layerType]

    if (currentTileLayer) {
      map.removeLayer(currentTileLayer)
    }

    const newTileLayer = L.tileLayer(layer.url, {
      attribution: layer.attribution,
      noWrap: true,
    })

    newTileLayer.addTo(map)
    setCurrentTileLayer(newTileLayer)
    setActiveLayer(layerType)
  }

  const calculateDistance = (p1: Point, p2: Point): number => {
    const R = 6371
    const dLat = ((p2.lat - p1.lat) * Math.PI) / 180
    const dLng = ((p2.lng - p1.lng) * Math.PI) / 180
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((p1.lat * Math.PI) / 180) *
        Math.cos((p2.lat * Math.PI) / 180) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2)
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
    return R * c
  }

  const clearMeasurement = () => {
    markers.forEach((marker) => map.removeLayer(marker))
    if (polyline) map.removeLayer(polyline)
    setMarkers([])
    setPolyline(null)
    setPoints([])
    setDistance(null)
  }

  const toggleMeasure = () => {
    if (isMeasuring) {
      clearMeasurement()
    }
    setIsMeasuring(!isMeasuring)
  }

  useMapEvents({
    click(e) {
      if (!isMeasuring) return

      const newPoint = { lat: e.latlng.lat, lng: e.latlng.lng }

      if (points.length >= 2) {
        clearMeasurement()
        return
      }

      const marker = L.circleMarker([newPoint.lat, newPoint.lng], {
        radius: 6,
        fillColor: '#4a90d9',
        fillOpacity: 1,
        color: '#fff',
        weight: 2,
      }).addTo(map)

      const newPoints = [...points, newPoint]
      const newMarkers = [...markers, marker]

      setPoints(newPoints)
      setMarkers(newMarkers)

      if (newPoints.length === 2) {
        const line = L.polyline(
          [
            [newPoints[0].lat, newPoints[0].lng],
            [newPoints[1].lat, newPoints[1].lng],
          ],
          {
            color: '#4a90d9',
            weight: 2,
            dashArray: '5, 10',
          }
        ).addTo(map)

        setPolyline(line)
        setDistance(calculateDistance(newPoints[0], newPoints[1]))
      }
    },
  })

  useEffect(() => {
    if (isMeasuring) {
      map.getContainer().style.cursor = 'crosshair'
    } else {
      map.getContainer().style.cursor = ''
    }

    return () => {
      map.getContainer().style.cursor = ''
    }
  }, [isMeasuring, map])

  return (
    <div className="map-controls" ref={containerRef}>
      {/* Distance Measure */}
      <div className="control-group">
        <button
          className={`control-btn ${isMeasuring ? 'control-btn--active' : ''}`}
          onClick={toggleMeasure}
          title="거리 측정"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M21 6H3c-1.1 0-2 .9-2 2v8c0 1.1.9 2 2 2h18c1.1 0 2-.9 2-2V8c0-1.1-.9-2-2-2zm0 10H3V8h2v4h2V8h2v4h2V8h2v4h2V8h2v4h2V8h2v8z"/>
          </svg>
        </button>
        {isMeasuring && (
          <div className="measure-tooltip">
            {points.length === 0 && <span>첫 번째 지점 클릭</span>}
            {points.length === 1 && <span>두 번째 지점 클릭</span>}
            {distance !== null && (
              <>
                <span className="measure-distance">
                  {distance < 1
                    ? `${(distance * 1000).toFixed(0)}m`
                    : `${distance.toFixed(1)}km`}
                </span>
                <button className="measure-reset" onClick={clearMeasurement}>
                  초기화
                </button>
              </>
            )}
          </div>
        )}
      </div>

      {/* Heatmap Toggle */}
      <div className="control-group">
        <button
          className={`control-btn ${showHeatmap ? 'control-btn--heatmap' : ''}`}
          onClick={onToggleHeatmap}
          title="히트맵"
        >
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
          </svg>
        </button>
      </div>

      {/* Layer Control */}
      <div className="control-group layer-group">
        <div className="layer-label">지도</div>
        {(Object.keys(LAYERS) as LayerType[]).map((key) => (
          <button
            key={key}
            className={`layer-btn ${activeLayer === key ? 'layer-btn--active' : ''}`}
            onClick={() => handleLayerChange(key)}
          >
            {LAYERS[key].name}
          </button>
        ))}
      </div>
    </div>
  )
}
