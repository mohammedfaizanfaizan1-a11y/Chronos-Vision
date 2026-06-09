import React, { useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout.jsx'
import Dashboard from './pages/Dashboard.jsx'
import Register from './pages/Register.jsx'
import Attendance from './pages/Attendance.jsx'
import Records from './pages/Records.jsx'
import Settings from './pages/Settings.jsx'
import { ModelLoadingScreen } from './components/ModelLoadingScreen.jsx'
import { loadModels } from './lib/faceApi.js'
import { db } from './lib/db.js'

export default function App() {
  const [modelsReady, setModelsReady] = useState(false)
  const [loadError, setLoadError] = useState(null)

  useEffect(() => {
    async function init() {
      try {
        await db.open()
        await loadModels()
        setModelsReady(true)
      } catch (err) {
        console.error('Initialization error:', err)
        setLoadError(err.message || 'Failed to initialize application')
      }
    }
    init()
  }, [])

  if (!modelsReady && !loadError) {
    return <ModelLoadingScreen />
  }

  if (loadError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#0a0f1e]">
        <div className="glass rounded-2xl p-8 max-w-md text-center">
          <div className="text-red-400 text-5xl mb-4">⚠️</div>
          <h2 className="text-xl font-bold text-white mb-2">Initialization Failed</h2>
          <p className="text-slate-400 text-sm mb-4">{loadError}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard />} />
          <Route path="register" element={<Register />} />
          <Route path="attendance" element={<Attendance />} />
          <Route path="records" element={<Records />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  )
}
