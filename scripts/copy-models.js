/**
 * Copies face-api model weights from node_modules into public/models/
 * so they are served as static assets during development and included
 * in the Vite build output.
 *
 * Run automatically before `npm run build`.
 */

import { cpSync, mkdirSync, existsSync } from 'fs'
import { resolve, dirname } from 'path'
import { fileURLToPath } from 'url'

const __dirname = dirname(fileURLToPath(import.meta.url))
const root = resolve(__dirname, '..')

const src = resolve(root, 'node_modules/@vladmandic/face-api/model')
const dest = resolve(root, 'public/models')

if (!existsSync(src)) {
  console.warn('[copy-models] Source not found:', src)
  console.warn('[copy-models] Skipping model copy. Run `npm install` first.')
  process.exit(0)
}

mkdirSync(dest, { recursive: true })
cpSync(src, dest, { recursive: true })
console.log('[copy-models] ✓ Face-api models copied to public/models/')
