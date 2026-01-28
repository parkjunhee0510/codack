import './Legend.css'

export function Legend() {
  return (
    <div className="legend">
      <h3 className="legend-title">범례</h3>
      <div className="legend-section">
        <span className="legend-label">분쟁 강도</span>
        <div className="legend-items">
          <div className="legend-item">
            <span
              className="legend-marker"
              style={{ background: '#e74c3c', width: '12px', height: '12px' }}
            />
            <span className="legend-text">높음</span>
          </div>
          <div className="legend-item">
            <span
              className="legend-marker"
              style={{ background: '#f39c12', width: '9px', height: '9px' }}
            />
            <span className="legend-text">중간</span>
          </div>
          <div className="legend-item">
            <span
              className="legend-marker"
              style={{ background: '#27ae60', width: '6px', height: '6px' }}
            />
            <span className="legend-text">낮음</span>
          </div>
        </div>
      </div>
    </div>
  )
}
