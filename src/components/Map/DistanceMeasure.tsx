import { useMap, useMapEvents } from 'react-leaflet'
import { useState, useEffect } from 'react'
import L from 'leaflet'
import './DistanceMeasure.css'

interface Point {
  lat: number
  lng: number
}

export function DistanceMeasure() {
  const map = useMap()
  const [isActive, setIsActive] = useState(false)
  const [points, setPoints] = useState<Point[]>([])
  const [markers, setMarkers] = useState<L.CircleMarker[]>([])
  const [polyline, setPolyline] = useState<L.Polyline | null>(null)
  const [distance, setDistance] = useState<number | null>(null)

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
    if (isActive) {
      clearMeasurement()
    }
    setIsActive(!isActive)
  }

  useMapEvents({
    click(e) {
      if (!isActive) return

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
    if (isActive) {
      map.getContainer().style.cursor = 'crosshair'
    } else {
      map.getContainer().style.cursor = ''
    }

    return () => {
      map.getContainer().style.cursor = ''
    }
  }, [isActive, map])

  return (
    <div className="distance-measure">
      <button
        className={`measure-btn ${isActive ? 'measure-btn--active' : ''}`}
        onClick={toggleMeasure}
        title="거리 측정"
      >
        <span className="measure-icon">&#x1F4CF;</span>
      </button>
      {isActive && (
        <div className="measure-info">
          {points.length === 0 && <span>첫 번째 지점 클릭</span>}
          {points.length === 1 && <span>두 번째 지점 클릭</span>}
          {distance !== null && (
            <span className="measure-distance">
              {distance < 1
                ? `${(distance * 1000).toFixed(0)}m`
                : `${distance.toFixed(1)}km`}
            </span>
          )}
        </div>
      )}
      {isActive && points.length > 0 && (
        <button className="measure-clear" onClick={clearMeasurement}>
          초기화
        </button>
      )}
    </div>
  )
}
