import './HeatmapControl.css'

interface HeatmapControlProps {
  visible: boolean
  onToggle: () => void
}

export function HeatmapControl({ visible, onToggle }: HeatmapControlProps) {
  return (
    <div className="heatmap-control">
      <button
        className={`heatmap-btn ${visible ? 'heatmap-btn--active' : ''}`}
        onClick={onToggle}
        title="히트맵 표시"
      >
        <span className="heatmap-icon">&#x1F525;</span>
      </button>
      <span className="heatmap-label">히트맵</span>
    </div>
  )
}
