import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { Users, UserCheck, Calendar, TrendingUp, Clock, ScanFace } from 'lucide-react'
import { Link } from 'react-router-dom'
import { StatCard } from '../components/StatCard.jsx'
import { getAllPersons, getAttendanceByDate, getAllAttendance } from '../lib/db.js'

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalPersons: 0,
    todayPresent: 0,
    todayAbsent: 0,
    weekTotal: 0,
  })
  const [recentAttendance, setRecentAttendance] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      try {
        const today = new Date().toISOString().split('T')[0]
        const [persons, todayRecords, allRecords] = await Promise.all([
          getAllPersons(),
          getAttendanceByDate(today),
          getAllAttendance(),
        ])

        // Week total (last 7 days)
        const weekAgo = new Date()
        weekAgo.setDate(weekAgo.getDate() - 7)
        const weekTotal = allRecords.filter(r => new Date(r.timestamp) >= weekAgo).length

        setStats({
          totalPersons: persons.length,
          todayPresent: todayRecords.length,
          todayAbsent: Math.max(0, persons.length - todayRecords.length),
          weekTotal,
        })

        setRecentAttendance(allRecords.slice(0, 8))
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  const today = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  })

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white">Dashboard</h2>
          <p className="text-slate-400 text-sm mt-1 flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" />
            {today}
          </p>
        </div>
        <Link
          to="/attendance"
          className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <ScanFace className="w-4 h-4" />
          Take Attendance
        </Link>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Registered" value={stats.totalPersons} color="indigo" />
        <StatCard icon={UserCheck} label="Present Today" value={stats.todayPresent} color="green" />
        <StatCard icon={Users} label="Absent Today" value={stats.todayAbsent} color="red" />
        <StatCard icon={TrendingUp} label="This Week" value={stats.weekTotal} color="amber" trend="last 7 days" />
      </div>

      {/* Recent attendance */}
      <div className="glass rounded-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-indigo-500/20">
          <h3 className="font-semibold text-white flex items-center gap-2">
            <Calendar className="w-4 h-4 text-indigo-400" />
            Recent Attendance
          </h3>
          <Link to="/records" className="text-indigo-400 hover:text-indigo-300 text-xs transition-colors">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="p-8 text-center text-slate-500 text-sm">Loading…</div>
        ) : recentAttendance.length === 0 ? (
          <div className="p-8 text-center">
            <p className="text-slate-500 text-sm">No attendance records yet.</p>
            <Link to="/attendance" className="text-indigo-400 hover:text-indigo-300 text-sm mt-2 inline-block">
              Start taking attendance →
            </Link>
          </div>
        ) : (
          <div className="divide-y divide-slate-800">
            {recentAttendance.map((record, i) => (
              <motion.div
                key={record.id}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: i * 0.04 }}
                className="flex items-center gap-4 px-5 py-3"
              >
                <div className="w-8 h-8 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-xs font-bold flex-shrink-0">
                  {record.name.charAt(0).toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white truncate">{record.name}</p>
                  <p className="text-xs text-slate-500 truncate">{record.department}</p>
                </div>
                <div className="text-right flex-shrink-0">
                  <p className="text-xs text-slate-400">{record.date}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex-shrink-0">
                  Present
                </span>
              </motion.div>
            ))}
          </div>
        )}
      </div>

      {/* Quick actions */}
      {stats.totalPersons === 0 && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="glass rounded-2xl p-6 border border-indigo-500/30 text-center"
        >
          <p className="text-white font-semibold mb-1">Get started</p>
          <p className="text-slate-400 text-sm mb-4">Register your first person to begin tracking attendance.</p>
          <Link
            to="/register"
            className="inline-flex items-center gap-2 px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors"
          >
            <Users className="w-4 h-4" />
            Register Person
          </Link>
        </motion.div>
      )}
    </div>
  )
}
