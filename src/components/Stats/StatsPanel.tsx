import { useMemo } from 'react'
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from 'recharts'
import type { Conflict } from '../../types/conflict'
import './StatsPanel.css'

interface StatsPanelProps {
  conflicts: Conflict[]
  onClose: () => void
}

const COLORS = {
  type: ['#e74c3c', '#f39c12', '#3498db', '#27ae60', '#9b59b6', '#1abc9c', '#e91e63'],
  intensity: {
    high: '#e74c3c',
    medium: '#f39c12',
    low: '#27ae60',
  },
  region: ['#e74c3c', '#3498db', '#f39c12', '#27ae60', '#9b59b6', '#1abc9c'],
}

export function StatsPanel({ conflicts, onClose }: StatsPanelProps) {
  const stats = useMemo(() => {
    const byType: Record<string, number> = {}
    const byIntensity: Record<string, number> = {}
    const byRegion: Record<string, number> = {}
    const byStatus: Record<string, number> = {}

    conflicts.forEach((c) => {
      byType[c.type] = (byType[c.type] || 0) + 1
      byIntensity[c.intensity] = (byIntensity[c.intensity] || 0) + 1
      byRegion[c.region] = (byRegion[c.region] || 0) + 1
      byStatus[c.status] = (byStatus[c.status] || 0) + 1
    })

    return {
      total: conflicts.length,
      byType: Object.entries(byType).map(([name, value]) => ({ name, value })),
      byIntensity: Object.entries(byIntensity).map(([name, value]) => ({ name, value })),
      byRegion: Object.entries(byRegion).map(([name, value]) => ({ name, value })),
      byStatus: Object.entries(byStatus).map(([name, value]) => ({ name, value })),
    }
  }, [conflicts])

  const intensityLabel: Record<string, string> = {
    high: '높음',
    medium: '중간',
    low: '낮음',
  }

  return (
    <div className="stats-panel">
      <div className="stats-header">
        <h2 className="stats-title">통계 대시보드</h2>
        <button className="stats-close" onClick={onClose}>
          <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>
      </div>

      <div className="stats-content">
        <div className="stats-summary">
          <div className="stat-card">
            <span className="stat-value">{stats.total}</span>
            <span className="stat-label">총 분쟁</span>
          </div>
          <div className="stat-card stat-card--high">
            <span className="stat-value">{stats.byIntensity.find(i => i.name === 'high')?.value || 0}</span>
            <span className="stat-label">고강도</span>
          </div>
          <div className="stat-card stat-card--medium">
            <span className="stat-value">{stats.byIntensity.find(i => i.name === 'medium')?.value || 0}</span>
            <span className="stat-label">중강도</span>
          </div>
          <div className="stat-card stat-card--low">
            <span className="stat-value">{stats.byIntensity.find(i => i.name === 'low')?.value || 0}</span>
            <span className="stat-label">저강도</span>
          </div>
        </div>

        <div className="stats-charts">
          <div className="chart-section">
            <h3 className="chart-title">유형별 분포</h3>
            <ResponsiveContainer width="100%" height={150}>
              <PieChart>
                <Pie
                  data={stats.byType}
                  cx="50%"
                  cy="50%"
                  innerRadius={30}
                  outerRadius={50}
                  dataKey="value"
                  label={({ name, percent }) => `${name} ${((percent ?? 0) * 100).toFixed(0)}%`}
                  labelLine={false}
                >
                  {stats.byType.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS.type[index % COLORS.type.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-section">
            <h3 className="chart-title">지역별 분포</h3>
            <ResponsiveContainer width="100%" height={150}>
              <BarChart data={stats.byRegion} layout="vertical">
                <XAxis type="number" hide />
                <YAxis type="category" dataKey="name" width={50} tick={{ fontSize: 10, fill: '#a0a0a0' }} />
                <Tooltip />
                <Bar dataKey="value" radius={[0, 4, 4, 0]}>
                  {stats.byRegion.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS.region[index % COLORS.region.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-section">
            <h3 className="chart-title">강도별 분포</h3>
            <ResponsiveContainer width="100%" height={100}>
              <BarChart data={stats.byIntensity}>
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#a0a0a0' }}
                  tickFormatter={(value) => intensityLabel[value] || value}
                />
                <YAxis hide />
                <Tooltip formatter={(value, name) => [value, intensityLabel[name as string] || name]} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {stats.byIntensity.map((entry) => (
                    <Cell
                      key={`cell-${entry.name}`}
                      fill={COLORS.intensity[entry.name as keyof typeof COLORS.intensity] || '#888'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="chart-section">
            <h3 className="chart-title">상태별 분포</h3>
            <div className="status-list">
              {stats.byStatus.map((item) => (
                <div key={item.name} className="status-item">
                  <span className="status-name">{item.name}</span>
                  <span className="status-value">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
