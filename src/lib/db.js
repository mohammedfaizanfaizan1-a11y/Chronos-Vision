import Dexie from 'dexie'

export const db = new Dexie('ChronosVisionDB')

db.version(1).stores({
  persons: '++id, name, department, createdAt',
  faceDescriptors: '++id, personId, createdAt',
  attendance: '++id, personId, name, department, timestamp, date, status',
  settings: 'key',
})

// ── Persons ──────────────────────────────────────────────────────────────────

export async function addPerson(name, department, photoDataUrl) {
  return db.persons.add({
    name: name.trim(),
    department: department.trim(),
    photo: photoDataUrl || null,
    createdAt: new Date().toISOString(),
  })
}

export async function getAllPersons() {
  return db.persons.orderBy('name').toArray()
}

export async function getPersonById(id) {
  return db.persons.get(id)
}

export async function updatePerson(id, updates) {
  return db.persons.update(id, updates)
}

export async function deletePerson(id) {
  await db.faceDescriptors.where('personId').equals(id).delete()
  await db.attendance.where('personId').equals(id).delete()
  return db.persons.delete(id)
}

// ── Face Descriptors ──────────────────────────────────────────────────────────

export async function addFaceDescriptor(personId, descriptor) {
  return db.faceDescriptors.add({
    personId,
    descriptor: Array.from(descriptor),
    createdAt: new Date().toISOString(),
  })
}

export async function getFaceDescriptorsForPerson(personId) {
  return db.faceDescriptors.where('personId').equals(personId).toArray()
}

export async function getAllFaceDescriptors() {
  return db.faceDescriptors.toArray()
}

export async function deleteFaceDescriptorsForPerson(personId) {
  return db.faceDescriptors.where('personId').equals(personId).delete()
}

// ── Attendance ────────────────────────────────────────────────────────────────

export async function markAttendance(personId, name, department) {
  const now = new Date()
  const date = now.toISOString().split('T')[0]

  // Prevent duplicate entries within the same day
  const existing = await db.attendance
    .where('personId').equals(personId)
    .and(r => r.date === date)
    .first()

  if (existing) return { duplicate: true, record: existing }

  const id = await db.attendance.add({
    personId,
    name,
    department,
    timestamp: now.toISOString(),
    date,
    status: 'present',
  })

  return { duplicate: false, record: { id, personId, name, department, timestamp: now.toISOString(), date, status: 'present' } }
}

export async function getAttendanceByDate(date) {
  return db.attendance.where('date').equals(date).toArray()
}

export async function getAllAttendance() {
  return db.attendance.orderBy('timestamp').reverse().toArray()
}

export async function deleteAttendanceRecord(id) {
  return db.attendance.delete(id)
}

export async function clearAllAttendance() {
  return db.attendance.clear()
}

// ── Settings ──────────────────────────────────────────────────────────────────

export async function getSetting(key, defaultValue = null) {
  const row = await db.settings.get(key)
  return row ? row.value : defaultValue
}

export async function setSetting(key, value) {
  return db.settings.put({ key, value })
}
