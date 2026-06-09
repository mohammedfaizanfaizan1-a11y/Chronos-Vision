import React, { useRef, useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import Webcam from 'react-webcam'
import {
  UserPlus, Camera, CheckCircle, Trash2, RefreshCw,
  ChevronRight, Users, AlertCircle,
} from 'lucide-react'
import { addPerson, addFaceDescriptor, getAllPersons, deletePerson } from '../lib/db.js'
import { detectFaceDescriptor } from '../lib/faceApi.js'
import { ConfirmDialog } from '../components/ConfirmDialog.jsx'

const CAPTURE_COUNT = 5

export default function Register() {
  const webcamRef = useRef(null)
  const [step, setStep] = useState('form') // form | capture | done
  const [name, setName] = useState('')
  const [department, setDepartment] = useState('')
  const [captures, setCaptures] = useState([]) // { dataUrl, descriptor }
  const [capturing, setCapturing] = useState(false)
  const [error, setError] = useState('')
  const [persons, setPersons] = useState([])
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    loadPersons()
  }, [])

  async function loadPersons() {
    const list = await getAllPersons()
    setPersons(list)
  }

  function handleFormSubmit(e) {
    e.preventDefault()
    if (!name.trim() || !department.trim()) {
      setError('Please fill in all fields.')
      return
    }
    setError('')
    setStep('capture')
    setCaptures([])
  }

  const captureFrame = useCallback(async () => {
    if (!webcamRef.current || capturing) return
    setCapturing(true)
    setError('')

    try {
      const imageSrc = webcamRef.current.getScreenshot()
      if (!imageSrc) throw new Error('Could not capture image from camera.')

      // Create an image element to run face detection on
      const img = new Image()
      img.src = imageSrc
      await new Promise((res, rej) => {
        img.onload = res
        img.onerror = rej
      })

      const descriptor = await detectFaceDescriptor(img)
      if (!descriptor) {
        setError('No face detected. Please look directly at the camera.')
        return
      }

      setCaptures(prev => [...prev, { dataUrl: imageSrc, descriptor }])
    } catch (err) {
      setError(err.message || 'Capture failed.')
    } finally {
      setCapturing(false)
    }
  }, [capturing])

  async function handleSave() {
    if (captures.length < CAPTURE_COUNT) {
      setError(`Please capture ${CAPTURE_COUNT} face samples.`)
      return
    }
    setSaving(true)
    setError('')
    try {
      const personId = await addPerson(name, department, captures[0].dataUrl)
      for (const cap of captures) {
        await addFaceDescriptor(personId, cap.descriptor)
      }
      setStep('done')
      await loadPersons()
    } catch (err) {
      setError(err.message || 'Failed to save.')
    } finally {
      setSaving(false)
    }
  }

  function handleReset() {
    setStep('form')
    setName('')
    setDepartment('')
    setCaptures([])
    setError('')
  }

  async function handleDelete(person) {
    await deletePerson(person.id)
    setDeleteTarget(null)
    await loadPersons()
  }

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white">Register Person</h2>
        <p className="text-slate-400 text-sm mt-1">Add a new person and capture their face samples.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Left: Registration flow */}
        <div className="space-y-4">
          <AnimatePresence mode="wait">
            {step === 'form' && (
              <motion.div
                key="form"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass rounded-2xl p-6 space-y-4"
              >
                <h3 className="font-semibold text-white flex items-center gap-2">
                  <UserPlus className="w-4 h-4 text-indigo-400" />
                  Person Details
                </h3>
                <form onSubmit={handleFormSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder="e.g. Jane Smith"
                      className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-400 mb-1.5">Department</label>
                    <input
                      type="text"
                      value={department}
                      onChange={e => setDepartment(e.target.value)}
                      placeholder="e.g. Engineering"
                      className="w-full bg-slate-800/60 border border-slate-700 rounded-xl px-4 py-2.5 text-white text-sm placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                  </div>
                  {error && (
                    <p className="text-red-400 text-xs flex items-center gap-1.5">
                      <AlertCircle className="w-3.5 h-3.5" /> {error}
                    </p>
                  )}
                  <button
                    type="submit"
                    className="w-full flex items-center justify-center gap-2 py-2.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors"
                  >
                    Next: Capture Face <ChevronRight className="w-4 h-4" />
                  </button>
                </form>
              </motion.div>
            )}

            {step === 'capture' && (
              <motion.div
                key="capture"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="glass rounded-2xl p-6 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-white flex items-center gap-2">
                    <Camera className="w-4 h-4 text-indigo-400" />
                    Capture Face Samples
                  </h3>
                  <span className="text-xs text-slate-400">{captures.length}/{CAPTURE_COUNT}</span>
                </div>

                <div className="relative rounded-xl overflow-hidden bg-slate-900 aspect-video">
                  <Webcam
                    ref={webcamRef}
                    screenshotFormat="image/jpeg"
                    className="w-full h-full object-cover"
                    videoConstraints={{ facingMode: 'user' }}
                  />
                  {/* Scan overlay */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute inset-4 border-2 border-indigo-500/50 rounded-xl" />
                    <div className="absolute left-4 right-4 h-0.5 bg-indigo-500/60 animate-scan" />
                  </div>
                </div>

                {/* Progress dots */}
                <div className="flex gap-2 justify-center">
                  {Array.from({ length: CAPTURE_COUNT }).map((_, i) => (
                    <div
                      key={i}
                      className={`w-2.5 h-2.5 rounded-full transition-colors ${
                        i < captures.length ? 'bg-indigo-500' : 'bg-slate-700'
                      }`}
                    />
                  ))}
                </div>

                {error && (
                  <p className="text-red-400 text-xs flex items-center gap-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> {error}
                  </p>
                )}

                <div className="flex gap-3">
                  <button
                    onClick={handleReset}
                    className="flex items-center gap-1.5 px-4 py-2 border border-slate-600 text-slate-300 hover:bg-white/5 rounded-xl text-sm transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Back
                  </button>
                  {captures.length < CAPTURE_COUNT ? (
                    <button
                      onClick={captureFrame}
                      disabled={capturing}
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      <Camera className="w-4 h-4" />
                      {capturing ? 'Detecting…' : `Capture (${captures.length}/${CAPTURE_COUNT})`}
                    </button>
                  ) : (
                    <button
                      onClick={handleSave}
                      disabled={saving}
                      className="flex-1 flex items-center justify-center gap-2 py-2 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white rounded-xl text-sm font-medium transition-colors"
                    >
                      <CheckCircle className="w-4 h-4" />
                      {saving ? 'Saving…' : 'Save Person'}
                    </button>
                  )}
                </div>
              </motion.div>
            )}

            {step === 'done' && (
              <motion.div
                key="done"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass rounded-2xl p-8 text-center space-y-4"
              >
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8 text-emerald-400" />
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Registration Complete!</h3>
                  <p className="text-slate-400 text-sm mt-1">
                    <span className="text-white font-medium">{name}</span> has been registered successfully.
                  </p>
                </div>
                <button
                  onClick={handleReset}
                  className="px-6 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-sm font-medium transition-colors"
                >
                  Register Another
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right: Registered persons list */}
        <div className="glass rounded-2xl overflow-hidden">
          <div className="flex items-center gap-2 px-5 py-4 border-b border-indigo-500/20">
            <Users className="w-4 h-4 text-indigo-400" />
            <h3 className="font-semibold text-white">Registered Persons</h3>
            <span className="ml-auto text-xs text-slate-500">{persons.length} total</span>
          </div>
          {persons.length === 0 ? (
            <div className="p-8 text-center text-slate-500 text-sm">No persons registered yet.</div>
          ) : (
            <div className="divide-y divide-slate-800 max-h-96 overflow-y-auto">
              {persons.map(p => (
                <div key={p.id} className="flex items-center gap-3 px-5 py-3">
                  {p.photo ? (
                    <img src={p.photo} alt={p.name} className="w-9 h-9 rounded-full object-cover flex-shrink-0" />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 text-sm font-bold flex-shrink-0">
                      {p.name.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{p.name}</p>
                    <p className="text-xs text-slate-500 truncate">{p.department}</p>
                  </div>
                  <button
                    onClick={() => setDeleteTarget(p)}
                    className="text-slate-600 hover:text-red-400 transition-colors flex-shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={!!deleteTarget}
        title="Delete Person"
        message={`Remove ${deleteTarget?.name} and all their attendance records? This cannot be undone.`}
        danger
        onConfirm={() => handleDelete(deleteTarget)}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  )
}
