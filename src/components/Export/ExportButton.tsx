import { useState } from 'react'
import type { Conflict } from '../../types/conflict'
import { exportToJSON, exportToCSV } from '../../utils/exportData'
import './ExportButton.css'

interface ExportButtonProps {
  conflicts: Conflict[]
}

export function ExportButton({ conflicts }: ExportButtonProps) {
  const [isOpen, setIsOpen] = useState(false)

  const handleExportJSON = () => {
    exportToJSON(conflicts)
    setIsOpen(false)
  }

  const handleExportCSV = () => {
    exportToCSV(conflicts)
    setIsOpen(false)
  }

  return (
    <div className="export-wrapper">
      <button
        className="export-btn"
        onClick={() => setIsOpen(!isOpen)}
        title="데이터 내보내기"
      >
        <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
          <path d="M19 9h-4V3H9v6H5l7 7 7-7zM5 18v2h14v-2H5z"/>
        </svg>
        <span>내보내기</span>
      </button>
      {isOpen && (
        <>
          <div className="export-backdrop" onClick={() => setIsOpen(false)} />
          <div className="export-menu">
            <button className="export-menu-item" onClick={handleExportJSON}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z"/>
              </svg>
              JSON
            </button>
            <button className="export-menu-item" onClick={handleExportCSV}>
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
                <path d="M14 2H6c-1.1 0-2 .9-2 2v16c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V8l-6-6zm-1 7V3.5L18.5 9H13z"/>
              </svg>
              CSV
            </button>
          </div>
        </>
      )}
    </div>
  )
}
