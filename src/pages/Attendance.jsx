import React, { useRef, useState, useEffect, useCallback } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Webcam from 'react-webcam'
import confetti from 'canvas-confetti'
import { ScanFace, CheckCircle, AlertCircle, Users, Clock, RefreshCw } from 'lucide-react'
import {
  getAllPersons,
  getAllFaceDescriptors,
  markAttendance,
  getAttendanceByDate,
} from '../lib/db.js'
import { detectFaceDescriptor, buildFaceMatcher, matchDescriptor } from '../lib/faceApi.js'

const SCAN_INTERVAL_MS = 1800

export default function Attendance() {
  const webcamRef = useRef(null)
  const intervalRef = useRef(null)
  const [scanning, setScanning] = useState(false)
  const [faceMatcher, setFaceMatcher] = useState(null)
  const [personMap, setPersonMap] = useState({}) // personId -> person
  const [todayRecords, setTodayRecords] = useState([])
  const [lastResult, setLastResult] = useState(null) // { name, status: 'marked'|'duplicate'|'unknown' }
  const [error, setError] = useState('')
  const [initialized, setInitialized] = useState(false)

  const today = new Date().toISOString().split('T')[0]

  useEffect(() => {
    initMatcher()
    loadTodayRecords()
    return () => stopScanning()
  }, [])

  async function initMatcher() {
    try {
      const [persons, descriptors] = await Promise.all([
        getAllPersons(),
        getAllFaceDescriptors(),
      ])

      const map = {}
      persons.forEach(p => { map[p.id] = p })
      setPersonMap(map)

      if (descriptors.length === 0) {
        setError('No registered faces found. Please register people first.')
        setInitialized(true)
        return
      }

      // Enrich descriptors with person names
      const labeled = descriptors.map(d => ({
        personId: d.personId,
        name: map[d.personId]?.name || 'Unknown',
        descriptor: d.descriptor,
      }))

      const matcher = buildFaceMatcher(labeled, 0.5)
      setFaceMatcher(matcher)
      setInitialized(true)
    } catch (err) {
      setError('Failed to initialize face matcher: ' + err.message)
      setInitialized(true)
    }
  }

  async function loadTodayRecords() {
    const records = await getAttendanceByDate(today)
    setTodayRecords(records)
  }

  const scanFrame = useCallback(async () => {
    if (!webcamRef.current || !faceMatcher) return

    const imageSrc = webcamRef.current.getScreenshot()
    if (!imageSrc) return

    const img = new Image()
    img.src = imageSrc
    await new Promise(res => { img.onload = res; img.onerror = res })

    const descriptor = await detectFaceDescriptor(img)
    if (!descriptor) {
      setLastResult({ status: 'no_face' })
      return
    }

    const match = matchDescriptor(faceMatcher, descriptor)
    if (!match) {
      setLastResult({ status: 'unknown' })
      return
    }

    const person = personMap[match.personId]
    if (!person) return

    const result = await markAttendance(match.personId, person.name, person.department)

    if (result.duplicate) {
      setLastResult({ name: person.name, status: 'duplicate' })
    } else {
      setLastResult({ name: person.name, status: 'marked' })
      confetti({ particleCount: 80, spread: 60, origin: { y: 0.6 }, colors: ['#6366f1', '#8b5cf6', '#10b981'] })
      await loadTodayRecords()
    }
  }, [faceMatcher, personMap, today])

  function startScanning() {
    if (scanning) return
    setScanning(true)
    setLastResult(null)
    intervalRef.current = setInterval(scanFrame, SCAN_INTERVAL_MS)
  }

  function stopScanning() {
    setScanning(false)
    if (intervalRef.current) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }

  function toggleScanning() {
    if (scanning) stopScanning()
    else startScanning()
  }

  const resultColors = {
    marked: 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400',
    duplicate: 'bg-amber-500/10 border-amber-500/30 text-amber-400',
    unknown: 'bg-red-500/10 border-red-500/30 text-red-400',
    no_face: 'bg-slate-500/10 border-slate-500/30 text-slate-400',
  }

  const resultMessages = {
    marked: name => `✓ ${name} marked present`,
    duplicate: name => `${name} already marked today`,
    unknown: () => 'Face not recognized',
    no_face: () => 'No face detected',
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Take Attendance</h2>
        <p className="text-slate-400 text-sm mt-1">
          Point the camera at a registered person to mark attendance automatically.
        </p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Camera panel */}
        <div className="space-y-4">
          <div className="glass rounded-2xl overflow-hidden">
            <div className="relative aspect-video bg-slate-900">
              <Webcam
                ref={webcamRef}
                screenshotFormat="image/jpeg"
                className="w-full h-full object-cover"
                videoConstraints={{ facingMode: 'user' }}
              />

              {/* Scan overlay */}
              {scanning && (
                <div className="absolute inset-0 pointer-events-none">
                  <div className="absolute inset-4 border-2 border-indigo-500/60 rounded-xl" />
                  <div className="absolute left-4 right-4 h-0.5 bg-indigo-500/70 animate-scan" />
                  <div className="absolute top-2 right-2 flex items-center gap-1.5 bg-black/50 rounded-full px-2 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
                    <span className="text-[10px] text-white font-medium">LIVE</span>
                  </div>
                </div>
              )}

              {!initialized && (
                <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                  <p className="text-slate-300 text-sm">Initializing…</p>
                </div>
              )}
            </div>

            <div className="p-4 space-y-3">
              {error && (
                <p className="text-red-400 text-xs flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" /> {error}
                </p>
              )}

              {/* Last result */}
              <AnimatePresence mode="wait">
                {lastResult && (
                  <motion.div
                    key={lastResult.status + lastResult.name}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`px-3 py-2 rounded-xl border text-sm ${resultColors[lastResult.status]}`}
                  >
                    {resultMessages[lastResult.status]?.(lastResult.name)}
                  </motion.div>
                )}
              </AnimatePresence>

              <button
                onClick={toggleScanning}
                disabled={!initialized || !!error}
                className={`w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-medium transition-colors disabled:opacity-40 ${
                  scanning
                    ? 'bg-red-600/20 border border-red-500/30 text-red-400 hover:bg-red-600/30'
                    : 'bg-indigo-600 hover:bg-indigo-500 text-white'
                }`}
              >
                {scanning ? (
                  <><RefreshCw className="w-4 h-4 animate-spin" /> Stop Scanning</>
                ) : (
                  <><ScanFace className="w-4 h-4" /> Start Scanning</>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Today's attendance */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-indigo-500/20">
            <Clock className="w-4 h-4 text-indigo-400" />
            <h3 className="font-semibold text-white">Today's Attendance</h3>
            <span className="ml-auto text-xs text-slate-500">{todayRecords.length} present</span>
          </div>

          {todayRecords.length === 0 ? (
            <div className="p-8 text-center">
              <Users className="w-8 h-8 text-slate-700 mx-auto mb-2" />
              <p className="text-slate-500 text-sm">No attendance marked yet today.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-96 overflow-y-auto">
              {todayRecords.map((record, i) => (
                <motion.div
                  key={record.id}
                  initial={{ opacity: 0, x: 10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.03 }}
                  className="flex items-center gap-3 px-5 py-3"
                >
                  <div className="w-8 h-8 rounded-full bg-emerald-600/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xs font-bold flex-shrink-0">
                    {record.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{record.name}</p>
                    <p className="text-xs text-slate-500 truncate">{record.department}</p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="text-xs text-slate-400">
                      {new Date(record.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </p>
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 ml-auto mt-0.5" />
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
