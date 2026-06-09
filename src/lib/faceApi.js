import * as faceapi from '@vladmandic/face-api'

const MODEL_URL = '/models'

let modelsLoaded = false

export async function loadModels() {
  if (modelsLoaded) return

  await Promise.all([
    faceapi.nets.ssdMobilenetv1.loadFromUri(MODEL_URL),
    faceapi.nets.faceLandmark68Net.loadFromUri(MODEL_URL),
    faceapi.nets.faceRecognitionNet.loadFromUri(MODEL_URL),
  ])

  modelsLoaded = true
}

export function areModelsLoaded() {
  return modelsLoaded
}

/**
 * Detect a single face in an image element and return its 128-d descriptor.
 * Returns null if no face is found.
 */
export async function detectFaceDescriptor(imageElement) {
  const detection = await faceapi
    .detectSingleFace(imageElement, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
    .withFaceLandmarks()
    .withFaceDescriptor()

  return detection ? detection.descriptor : null
}

/**
 * Detect all faces in an image element and return their descriptors.
 */
export async function detectAllFaceDescriptors(imageElement) {
  const detections = await faceapi
    .detectAllFaces(imageElement, new faceapi.SsdMobilenetv1Options({ minConfidence: 0.5 }))
    .withFaceLandmarks()
    .withFaceDescriptors()

  return detections.map(d => d.descriptor)
}

/**
 * Build a FaceMatcher from stored labeled descriptors.
 * @param {Array<{personId: number, name: string, descriptor: number[]}>} labeledData
 */
export function buildFaceMatcher(labeledData, threshold = 0.5) {
  if (!labeledData || labeledData.length === 0) return null

  // Group descriptors by personId
  const grouped = {}
  for (const item of labeledData) {
    const key = `${item.personId}::${item.name}`
    if (!grouped[key]) grouped[key] = []
    grouped[key].push(new Float32Array(item.descriptor))
  }

  const labeledDescriptors = Object.entries(grouped).map(([key, descriptors]) => {
    return new faceapi.LabeledFaceDescriptors(key, descriptors)
  })

  return new faceapi.FaceMatcher(labeledDescriptors, threshold)
}

/**
 * Match a descriptor against a FaceMatcher.
 * Returns { personId, name, distance } or null if no match.
 */
export function matchDescriptor(faceMatcher, descriptor) {
  if (!faceMatcher) return null

  const match = faceMatcher.findBestMatch(descriptor)
  if (match.label === 'unknown') return null

  const [personId, name] = match.label.split('::')
  return {
    personId: parseInt(personId, 10),
    name,
    distance: match.distance,
  }
}

/**
 * Draw face detections on a canvas overlay.
 */
export async function drawDetections(videoElement, canvas, detections) {
  const dims = faceapi.matchDimensions(canvas, videoElement, true)
  const resized = faceapi.resizeResults(detections, dims)
  faceapi.draw.drawDetections(canvas, resized)
  faceapi.draw.drawFaceLandmarks(canvas, resized)
}

export { faceapi }
