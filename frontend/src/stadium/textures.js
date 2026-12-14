import * as THREE from 'three'
import { PITCH } from './data.js'

// Texture des écrans LED : défile le long de l'écran circulaire et des panneaux du bord du terrain.
export function makeLedTexture(accent = '#ff7a1a', name = 'ESTADIOSO') {
  const canvas = document.createElement('canvas')
  canvas.width = 1024
  canvas.height = 64
  const ctx = canvas.getContext('2d')
  const background = ctx.createLinearGradient(0, 0, 1024, 0)
  background.addColorStop(0, '#0b1d44')
  background.addColorStop(0.5, '#173a86')
  background.addColorStop(1, '#0b1d44')
  ctx.fillStyle = background
  ctx.fillRect(0, 0, 1024, 64)
  ctx.fillStyle = accent
  ctx.fillRect(0, 0, 18, 64)
  ctx.fillRect(512, 0, 18, 64)
  ctx.font = '800 38px system-ui, sans-serif'
  ctx.textBaseline = 'middle'
  ctx.fillStyle = '#ffffff'
  ctx.fillText('ESTADIOSO', 40, 34)
  ctx.fillText('ESTADIOSO', 552, 34)
  ctx.font = '600 30px system-ui, sans-serif'
  ctx.fillStyle = '#8fdcff'
  ctx.fillText(name.toUpperCase(), 280, 34)
  ctx.fillText('CHOISISSEZ VOTRE PLACE', 762, 34)
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}

// Pelouse : bandes de tonte, léger grain et lignes du terrain, dessinés une fois dans un canvas.
export const PITCH_MARGIN = 5 // herbe autour des lignes (m)

export function makePitchTexture() {
  const L = PITCH.length + PITCH_MARGIN * 2
  const W = PITCH.width + PITCH_MARGIN * 2
  const scale = 2048 / L // pixels par mètre
  const canvas = document.createElement('canvas')
  canvas.width = 2048
  canvas.height = Math.round(W * scale)
  const ctx = canvas.getContext('2d')

  const stripes = 20
  for (let i = 0; i < stripes; i++) {
    ctx.fillStyle = i % 2 ? '#3d9a45' : '#358a3d'
    ctx.fillRect((i * canvas.width) / stripes, 0, canvas.width / stripes + 1, canvas.height)
  }
  // grain de l'herbe
  for (let i = 0; i < 60000; i++) {
    ctx.fillStyle = Math.random() < 0.5 ? 'rgba(0,0,0,0.06)' : 'rgba(255,255,255,0.04)'
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
  }

  // lignes, en mètres depuis le coin du terrain
  const m = (v) => (v + PITCH_MARGIN) * scale
  ctx.strokeStyle = 'rgba(255,255,255,0.92)'
  ctx.fillStyle = 'rgba(255,255,255,0.92)'
  ctx.lineWidth = 0.12 * scale
  const l = PITCH.length
  const w = PITCH.width
  const rect = (x, y, rw, rh) => ctx.strokeRect(m(x), m(y), rw * scale, rh * scale)
  const arc = (x, y, r, from, to) => {
    ctx.beginPath()
    ctx.arc(m(x), m(y), r * scale, from, to)
    ctx.stroke()
  }
  const spot = (x, y) => {
    ctx.beginPath()
    ctx.arc(m(x), m(y), 0.22 * scale, 0, Math.PI * 2)
    ctx.fill()
  }
  rect(0, 0, l, w)
  ctx.beginPath()
  ctx.moveTo(m(l / 2), m(0))
  ctx.lineTo(m(l / 2), m(w))
  ctx.stroke()
  arc(l / 2, w / 2, 9.15, 0, Math.PI * 2)
  spot(l / 2, w / 2)
  for (const side of [0, 1]) {
    const x0 = side ? l - 16.5 : 0
    rect(x0, w / 2 - 20.16, 16.5, 40.32)
    rect(side ? l - 5.5 : 0, w / 2 - 9.16, 5.5, 18.32)
    const penaltyX = side ? l - 11 : 11
    spot(penaltyX, w / 2)
    const angle = Math.acos(5.5 / 9.15)
    if (side) arc(penaltyX, w / 2, 9.15, Math.PI - angle, Math.PI + angle)
    else arc(penaltyX, w / 2, 9.15, -angle, angle)
  }
  arc(0, 0, 1, 0, Math.PI / 2)
  arc(l, 0, 1, Math.PI / 2, Math.PI)
  arc(0, w, 1, -Math.PI / 2, 0)
  arc(l, w, 1, Math.PI, Math.PI * 1.5)

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 16
  return { texture, size: [L, W] }
}

// Béton des gradins : un gris irrégulier, répété le long des tribunes
export function makeConcreteTexture() {
  const canvas = document.createElement('canvas')
  canvas.width = 256
  canvas.height = 256
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#b4b8bf'
  ctx.fillRect(0, 0, 256, 256)
  for (let i = 0; i < 9000; i++) {
    const shade = 150 + Math.floor(Math.random() * 60)
    ctx.fillStyle = `rgba(${shade},${shade},${shade + 4},0.35)`
    ctx.fillRect(Math.random() * 256, Math.random() * 256, 2, 2)
  }
  for (let i = 0; i < 25; i++) {
    ctx.fillStyle = 'rgba(90,95,105,0.06)'
    ctx.beginPath()
    ctx.arc(Math.random() * 256, Math.random() * 256, 10 + Math.random() * 30, 0, Math.PI * 2)
    ctx.fill()
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

// Écran géant : nom du stade, score et chronomètre du match, redessiné chaque seconde
export function makeScoreboard(stadium) {
  const canvas = document.createElement('canvas')
  canvas.width = 512
  canvas.height = 288
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  const ctx = canvas.getContext('2d')

  function draw(seconds) {
    const background = ctx.createLinearGradient(0, 0, 0, 288)
    background.addColorStop(0, '#0a1430')
    background.addColorStop(1, '#050a18')
    ctx.fillStyle = background
    ctx.fillRect(0, 0, 512, 288)
    ctx.fillStyle = stadium.accent
    ctx.fillRect(0, 0, 512, 10)
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillStyle = '#ffffff'
    ctx.font = '800 34px system-ui, sans-serif'
    ctx.fillText(stadium.name.toUpperCase(), 256, 52)
    ctx.font = '800 96px system-ui, sans-serif'
    ctx.fillText('0 – 0', 256, 150)
    const minutes = String(Math.floor(seconds / 60) % 100).padStart(2, '0')
    const secs = String(seconds % 60).padStart(2, '0')
    ctx.fillStyle = stadium.accent
    ctx.font = '700 40px system-ui, sans-serif'
    ctx.fillText(`${minutes}:${secs}`, 256, 232)
    ctx.fillStyle = 'rgba(255,255,255,0.6)'
    ctx.font = '600 18px system-ui, sans-serif'
    ctx.fillText('ESTADIOSO · MATCH DE DÉMO', 256, 272)
    texture.needsUpdate = true
  }

  draw(0)
  return { texture, draw }
}
