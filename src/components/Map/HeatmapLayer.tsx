import { useMap } from 'react-leaflet'
import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet.heat'
import type { Conflict } from '../../types/conflict'

interface HeatmapLayerProps {
  conflicts: Conflict[]
  visible: boolean
}

const INTENSITY_WEIGHTS: Record<string, number> = {
  high: 1.0,
  medium: 0.6,
  low: 0.3,
}

// Extend L type for heatLayer
declare module 'leaflet' {
  function heatLayer(
    latlngs: Array<[number, number, number]>,
    options?: {
      radius?: number
      blur?: number
      maxZoom?: number
      max?: number
      minOpacity?: number
      gradient?: Record<number, string>
    }
  ): L.Layer
}

export function HeatmapLayer({ conflicts, visible }: HeatmapLayerProps) {
  const map = useMap()
  const heatLayerRef = useRef<L.Layer | null>(null)

  useEffect(() => {
    if (!visible) {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current)
        heatLayerRef.current = null
      }
      return
    }

    const heatData: [number, number, number][] = conflicts.map((conflict) => {
      const weight = INTENSITY_WEIGHTS[conflict.intensity] || 0.5
      return [conflict.coordinates[0], conflict.coordinates[1], weight]
    })

    if (heatLayerRef.current) {
      map.removeLayer(heatLayerRef.current)
    }

    const heatLayer = L.heatLayer(heatData, {
      radius: 50,
      blur: 30,
      maxZoom: 15,
      max: 0.8,
      minOpacity: 0.4,
      gradient: {
        0.0: '#2ecc71',
        0.25: '#f1c40f',
        0.5: '#e67e22',
        0.75: '#e74c3c',
        1.0: '#8e44ad',
      },
    })

    heatLayer.addTo(map)
    heatLayerRef.current = heatLayer

    return () => {
      if (heatLayerRef.current) {
        map.removeLayer(heatLayerRef.current)
        heatLayerRef.current = null
      }
    }
  }, [map, conflicts, visible])

  return null
}
