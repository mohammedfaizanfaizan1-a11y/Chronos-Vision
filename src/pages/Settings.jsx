import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import {
  Settings as SettingsIcon, Shield, Database, Info,
  Trash2, Download, Eye, Moon,
} from 'lucide-react'
import { getSetting, setSetting, clearAllAttendance, getAllPersons, getAllAttendance } from '../lib/db.js'
import { exportToExcel } from '../lib/export.js'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

export default function Settings() {
  const [threshold, setThreshold] = useState(0.5)
  const [darkMode] = useState(true)
  const [confirmClear, setConfirmClear] = useState(false)
  const [saved, setSaved] = useState(false)
  const [dbStats, setDbStats] = useState({ persons: 0, records: 0 })

  useEffect(() => {
    async function load() {
      const t = await getSetting('matchThreshold', 0.5)
      setThreshold(t)

      const [persons, records] = await Promise.all([getAllPersons(), getAllAttendance()])
      setDbStats({ persons: persons.length, records: records.length })
    }
    load()
  }, [])

  async function handleSave() {
    await setSetting('matchThreshold', threshold)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  async function handleExportAll() {
    const records = await getAllAttendance()
    if (records.length === 0) return
    exportToExcel(records, 'all_attendance')
  }

  async function handleClearAttendance() {
    await clearAllAttendance()
    setConfirmClear(false)
    const records = await getAllAttendance()
    setDbStats(s => ({ ...s, records: records.length }))
  }

  return (
    <div className="p-6 max-w-2xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Settings</h2>
        <p className="text-slate-400 text-sm mt-1">Configure Chronos Vision preferences.</p>
      </div>

      {/* Recognition settings */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className="glass rounded-2xl p-6 space-y-5"
      >
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Eye className="w-4 h-4 text-indigo-400" />
          Face Recognition
        </h3>

        <div>
          <div className="flex items-center justify-between mb-2">
            <label className="text-sm text-slate-300">Match Threshold</label>
            <span className="text-sm font-mono text-indigo-400">{threshold.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0.3"
            max="0.8"
            step="0.01"
            value={threshold}
            onChange={e => setThreshold(parseFloat(e.target.value))}
            className="w-full accent-indigo-500"
          />
          <div className="flex justify-between text-[10px] text-slate-600 mt-1">
            <span>Strict (0.3)</span>
            <span>Lenient (0.8)</span>
          </div>
          <p className="text-xs text-slate-500 mt-2">
            Lower values require a closer match (fewer false positives). Higher values are more permissive.
          </p>
        </div>

        <button
          onClick={handleSave}
          className={`px-5 py-2 rounded-xl text-sm font-medium transition-all ${
            saved
              ? 'bg-emerald-600/20 border border-emerald-500/30 text-emerald-400'
              : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          {saved ? '✓ Saved' : 'Save Settings'}
        </button>
      </motion.div>

      {/* Database */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.05 }}
        className="glass rounded-2xl p-6 space-y-4"
      >
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Database className="w-4 h-4 text-indigo-400" />
          Database
        </h3>

        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-800/50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{dbStats.persons}</p>
            <p className="text-xs text-slate-500 mt-1">Registered Persons</p>
          </div>
          <div className="bg-slate-800/50 rounded-xl p-4 text-center">
            <p className="text-2xl font-bold text-white">{dbStats.records}</p>
            <p className="text-xs text-slate-500 mt-1">Attendance Records</p>
          </div>
        </div>

        <div className="flex gap-3 flex-wrap">
          <button
            onClick={handleExportAll}
            disabled={dbStats.records === 0}
            className="flex items-center gap-2 px-4 py-2 bg-indigo-600/20 border border-indigo-500/30 text-indigo-300 hover:bg-indigo-600/30 disabled:opacity-40 rounded-xl text-sm transition-colors"
          >
            <Download className="w-4 h-4" />
            Export All Records
          </button>
          <button
            onClick={() => setConfirmClear(true)}
            disabled={dbStats.records === 0}
            className="flex items-center gap-2 px-4 py-2 bg-red-600/10 border border-red-500/20 text-red-400 hover:bg-red-600/20 disabled:opacity-40 rounded-xl text-sm transition-colors"
          >
            <Trash2 className="w-4 h-4" />
            Clear Attendance
          </button>
        </div>
      </motion.div>

      {/* Privacy */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="glass rounded-2xl p-6 space-y-3"
      >
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Shield className="w-4 h-4 text-indigo-400" />
          Privacy
        </h3>
        <p className="text-sm text-slate-400">
          All data is stored locally on this device using IndexedDB. No data is sent to any server.
          Face descriptors are numerical vectors — no raw images are stored after registration.
        </p>
      </motion.div>

      {/* About */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.15 }}
        className="glass rounded-2xl p-6 space-y-2"
      >
        <h3 className="font-semibold text-white flex items-center gap-2">
          <Info className="w-4 h-4 text-indigo-400" />
          About
        </h3>
        <div className="text-sm text-slate-400 space-y-1">
          <p><span className="text-slate-300">App:</span> Chronos Vision</p>
          <p><span className="text-slate-300">Version:</span> 1.0.0</p>
          <p><span className="text-slate-300">Engine:</span> @vladmandic/face-api (SSD MobileNet v1)</p>
          <p><span className="text-slate-300">Storage:</span> Dexie (IndexedDB)</p>
          <p><span className="text-slate-300">Mode:</span> Fully offline</p>
        </div>
      </motion.div>

      <ConfirmDialog
        open={confirmClear}
        title="Clear Attendance Records"
        message="This will permanently delete all attendance records. Registered persons will not be affected."
        danger
        onConfirm={handleClearAttendance}
        onCancel={() => setConfirmClear(false)}
      />
    </div>
  )
}
