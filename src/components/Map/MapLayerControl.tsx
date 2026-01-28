import { useMap } from 'react-leaflet'
import { useState } from 'react'
import L from 'leaflet'
import './MapLayerControl.css'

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

export function MapLayerControl() {
  const map = useMap()
  const [activeLayer, setActiveLayer] = useState<LayerType>('dark')
  const [currentTileLayer, setCurrentTileLayer] = useState<L.TileLayer | null>(null)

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

  return (
    <div className="map-layer-control">
      <div className="layer-control-label">지도</div>
      <div className="layer-buttons">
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
