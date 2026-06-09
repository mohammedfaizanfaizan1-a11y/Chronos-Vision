import React from 'react'
import { motion } from 'framer-motion'

export function StatCard({ icon: Icon, label, value, color = 'indigo', trend }) {
  const colorMap = {
    indigo: 'bg-indigo-600/20 text-indigo-400 border-indigo-500/30',
    green: 'bg-emerald-600/20 text-emerald-400 border-emerald-500/30',
    amber: 'bg-amber-600/20 text-amber-400 border-amber-500/30',
    red: 'bg-red-600/20 text-red-400 border-red-500/30',
  }

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      className="glass rounded-2xl p-5 flex items-center gap-4"
    >
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center border ${colorMap[color]}`}>
        <Icon className="w-6 h-6" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-slate-400 text-xs font-medium truncate">{label}</p>
        <p className="text-2xl font-bold text-white mt-0.5">{value}</p>
        {trend && <p className="text-xs text-slate-500 mt-0.5">{trend}</p>}
      </div>
    </motion.div>
  )
}
