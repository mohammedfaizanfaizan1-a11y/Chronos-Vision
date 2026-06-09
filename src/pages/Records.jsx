import React, { useEffect, useState, useMemo } from 'react'
import { motion } from 'framer-motion'
import {
  ClipboardList, Search, Download, Trash2, Filter,
  Calendar, ChevronDown, FileSpreadsheet,
} from 'lucide-react'
import { getAllAttendance, deleteAttendanceRecord, clearAllAttendance } from '../lib/db.js'
import { exportToExcel, exportToCSV } from '../lib/export.js'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

export default function Records() {
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [dateFilter, setDateFilter] = useState('')
  const [showExportMenu, setShowExportMenu] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [clearAll, setClearAll] = useState(false)

  useEffect(() => {
    loadRecords()
  }, [])

  async function loadRecords() {
    setLoading(true)
    const data = await getAllAttendance()
    setRecords(data)
    setLoading(false)
  }

  const filtered = useMemo(() => {
    return records.filter(r => {
      const matchSearch =
        !search ||
        r.name.toLowerCase().includes(search.toLowerCase()) ||
        r.department.toLowerCase().includes(search.toLowerCase())
      const matchDate = !dateFilter || r.date === dateFilter
      return matchSearch && matchDate
    })
  }, [records, search, dateFilter])

  async function handleDelete(record) {
    await deleteAttendanceRecord(record.id)
    setDeleteTarget(null)
    await loadRecords()
  }

  async function handleClearAll() {
    await clearAllAttendance()
    setClearAll(false)
    await loadRecords()
  }

  function handleExport(format) {
    setShowExportMenu(false)
    if (filtered.length === 0) return
    if (format === 'xlsx') exportToExcel(filtered)
    else exportToCSV(filtered)
  }

  // Unique dates for filter dropdown
  const uniqueDates = useMemo(() => {
    const dates = [...new Set(records.map(r => r.date))].sort().reverse()
    return dates
  }, [records])

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div className="flex items-start justify-between gap-4 flex-wrap">
        <div>
          <h2 className="text-2xl font-bold text-white">Attendance Records</h2>
          <p className="text-slate-400 text-sm mt-1">{records.length} total records</p>
        </div>
        <div className="flex gap-2">
          {/* Export */}
          <div className="relative">
            <button
              onClick={() => setShowExportMenu(v => !v)}
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 rounded-xl text-sm transition-colors"
            >
              <Download className="w-4 h-4" />
              Export
              <ChevronDown className="w-3.5 h-3.5" />
            </button>
            {showExportMenu && (
              <div className="absolute right-0 top-full mt-1 glass rounded-xl overflow-hidden z-10 min-w-[140px] border border-indigo-500/20">
                <button
                  onClick={() => handleExport('xlsx')}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4 text-emerald-400" /> Excel (.xlsx)
                </button>
                <button
                  onClick={() => handleExport('csv')}
                  className="flex items-center gap-2 w-full px-4 py-2.5 text-sm text-slate-300 hover:bg-white/5 transition-colors"
                >
                  <Download className="w-4 h-4 text-indigo-400" /> CSV
                </button>
              </div>
            )}
          </div>

          {/* Clear all */}
          {records.length > 0 && (
            <button
              onClick={() => setClearAll(true)}
              className="flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-600/20 rounded-xl text-sm transition-colors"
            >
              <Trash2 className="w-4 h-4" />
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Filters */}
      <div className="flex gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <input
            type="text"
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search by name or department…"
            className="w-full bg-slate-800/60 border border-slate-700 rounded-xl pl-9 pr-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
          />
        </div>
        <div className="relative">
          <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
          <select
            value={dateFilter}
            onChange={e => setDateFilter(e.target.value)}
            className="bg-slate-800/60 border border-slate-700 rounded-xl pl-9 pr-8 py-2.5 text-white text-sm focus:outline-none focus:border-indigo-500 transition-colors appearance-none"
          >
            <option value="">All dates</option>
            {uniqueDates.map(d => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500 pointer-events-none" />
        </div>
      </div>

      {/* Table */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="flex items-center gap-2 px-5 py-4 border-b border-indigo-500/20">
          <ClipboardList className="w-4 h-4 text-indigo-400" />
          <h3 className="font-semibold text-white">Records</h3>
          <span className="ml-auto text-xs text-slate-500">{filtered.length} shown</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading…</div>
        ) : filtered.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-sm">
            {records.length === 0 ? 'No attendance records yet.' : 'No records match your filters.'}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Name</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Department</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Time</th>
                  <th className="text-left px-5 py-3 text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  <th className="px-5 py-3" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filtered.map((record, i) => (
                  <motion.tr
                    key={record.id}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: Math.min(i * 0.02, 0.3) }}
                    className="hover:bg-white/2 transition-colors"
                  >
                    <td className="px-5 py-3 text-white font-medium">{record.name}</td>
                    <td className="px-5 py-3 text-slate-400">{record.department}</td>
                    <td className="px-5 py-3 text-slate-400">{record.date}</td>
                    <td className="px-5 py-3 text-slate-400">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </td>
                    <td className="px-5 py-3">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {record.status}
                      </span>
                    </td>
                    <td className="px-5 py-3 text-right">
                      <button
                        onClick={() => setDeleteTarget(record)}
                        className="text-slate-600 hover:text-red-400 transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Record"
        message={`Remove attendance record for ${deleteTarget?.name} on ${deleteTarget?.date}?`}
        danger
        onConfirm={() => handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />

      <ConfirmDialog
        open={clearAll}
        title="Clear All Records"
        message="This will permanently delete all attendance records. This action cannot be undone."
        danger
        onConfirm={handleClearAll}
        onCancel={() => setClearAll(false)}
      />
    </div>
  )
}
