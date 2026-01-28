import type { Conflict } from '../types/conflict'

export function exportToJSON(conflicts: Conflict[], filename = 'conflicts') {
  const data = JSON.stringify(conflicts, null, 2)
  const blob = new Blob([data], { type: 'application/json' })
  downloadBlob(blob, `${filename}.json`)
}

export function exportToCSV(conflicts: Conflict[], filename = 'conflicts') {
  const headers = [
    'ID',
    '분쟁명',
    '위도',
    '경도',
    '유형',
    '강도',
    '시작일',
    '상태',
    '당사자',
    '설명',
    '지역',
  ]

  const rows = conflicts.map((c) => [
    c.id,
    c.name,
    c.coordinates[0],
    c.coordinates[1],
    c.type,
    c.intensity,
    c.startDate,
    c.status,
    c.parties.join('; '),
    c.description.replace(/"/g, '""'),
    c.region,
  ])

  const csvContent = [
    headers.join(','),
    ...rows.map((row) =>
      row.map((cell) => `"${cell}"`).join(',')
    ),
  ].join('\n')

  const BOM = '\uFEFF'
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8' })
  downloadBlob(blob, `${filename}.csv`)
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
