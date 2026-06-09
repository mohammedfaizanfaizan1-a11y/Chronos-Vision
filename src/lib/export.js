import * as XLSX from 'xlsx'

/**
 * Export attendance records to an Excel (.xlsx) file.
 */
export function exportToExcel(records, filename = 'attendance') {
  const rows = records.map(r => ({
    Name: r.name,
    Department: r.department,
    Date: r.date,
    Time: new Date(r.timestamp).toLocaleTimeString(),
    Status: r.status,
  }))

  const ws = XLSX.utils.json_to_sheet(rows)
  const wb = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance')

  // Auto-size columns
  const colWidths = Object.keys(rows[0] || {}).map(key => ({
    wch: Math.max(key.length, ...rows.map(r => String(r[key] || '').length)) + 2,
  }))
  ws['!cols'] = colWidths

  XLSX.writeFile(wb, `${filename}_${new Date().toISOString().split('T')[0]}.xlsx`)
}

/**
 * Export attendance records to a CSV string and trigger download.
 */
export function exportToCSV(records, filename = 'attendance') {
  const headers = ['Name', 'Department', 'Date', 'Time', 'Status']
  const rows = records.map(r => [
    `"${r.name}"`,
    `"${r.department}"`,
    r.date,
    new Date(r.timestamp).toLocaleTimeString(),
    r.status,
  ])

  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`
  a.click()
  URL.revokeObjectURL(url)
}
