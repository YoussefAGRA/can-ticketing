import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'

export const SEGMENTS = 360 // finesse des courbes du bol

// Point d'un « super-ellipse » de demi-axes a + d et b + d, au paramètre t (0 à 2π).
// shape = { a, b, n } ; n grand = plus rectangulaire.
export function curvePoint(shape, d, t) {
  const c = Math.cos(t)
  const s = Math.sin(t)
  const e = 2 / shape.n
  return [(shape.a + d) * Math.sign(c) * Math.abs(c) ** e, (shape.b + d) * Math.sign(s) * Math.abs(s) ** e]
}

// Courbe échantillonnée finement, avec sa longueur cumulée, pour placer des objets à intervalles réguliers.
export function sampleCurve(shape, d, samples = 1440) {
  const points = []
  const lengths = [0]
  for (let i = 0; i <= samples; i++) {
    points.push(curvePoint(shape, d, (i / samples) * Math.PI * 2))
    if (i > 0) {
      const [x0, z0] = points[i - 1]
      const [x1, z1] = points[i]
      lengths.push(lengths[i - 1] + Math.hypot(x1 - x0, z1 - z0))
    }
  }
  return { points, lengths, total: lengths[samples] }
}

// Position et tangente à la distance s le long de la courbe (s peut être négatif ou dépasser la longueur).
export function pointAt(curve, s) {
  const { points, lengths, total } = curve
  s = ((s % total) + total) % total
  let lo = 0
  let hi = lengths.length - 1
  while (hi - lo > 1) {
    const mid = (lo + hi) >> 1
    if (lengths[mid] <= s) lo = mid
    else hi = mid
  }
  const [x0, z0] = points[lo]
  const [x1, z1] = points[hi]
  const segment = lengths[hi] - lengths[lo] || 1
  const k = (s - lengths[lo]) / segment
  return {
    x: x0 + (x1 - x0) * k,
    z: z0 + (z1 - z0) * k,
    tx: (x1 - x0) / segment,
    tz: (z1 - z0) / segment,
  }
}

// Une ligne fermée de points [x, y, z] qui suit le bol, à la distance d et à la hauteur y.
// d peut être une fonction de t, pour une ligne qui ondule.
export function ring(shape, d, y, segments = SEGMENTS) {
  const line = []
  for (let i = 0; i <= segments; i++) {
    const t = (i / segments) * Math.PI * 2
    const [x, z] = curvePoint(shape, typeof d === 'function' ? d(t) : d, t)
    line.push([x, y, z])
  }
  return line
}

// Bande de triangles entre deux lignes fermées. u suit la longueur (uScale répétitions par mètre).
export function strip(lineA, lineB, uScale = 0) {
  const positions = []
  const uvs = []
  let along = 0
  for (let i = 0; i < lineA.length - 1; i++) {
    const a0 = lineA[i]
    const a1 = lineA[i + 1]
    const b0 = lineB[i]
    const b1 = lineB[i + 1]
    const step = Math.hypot(a1[0] - a0[0], a1[2] - a0[2])
    const u0 = along * uScale
    const u1 = (along + step) * uScale
    along += step
    positions.push(...a0, ...a1, ...b1, ...a0, ...b1, ...b0)
    uvs.push(u0, 0, u1, 0, u1, 1, u0, 0, u1, 1, u0, 1)
  }
  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  return geometry
}

export function merge(geometries) {
  const merged = mergeGeometries(geometries)
  merged.computeVertexNormals()
  return merged
}

// Les gradins d'un niveau : pour chaque rang, une contremarche (verticale) et une marche (horizontale).
// Renvoie des morceaux, à fusionner avec merge().
export function tierParts(shape, tier, parapet = 1.1) {
  const parts = []
  for (let r = 0; r < tier.rows; r++) {
    const d = tier.d0 + r * tier.depth
    const y = tier.y0 + r * tier.rise
    const below = r === 0 ? tier.baseY : tier.y0 + (r - 1) * tier.rise
    parts.push(strip(ring(shape, d, below), ring(shape, d, y), 0.25))
    parts.push(strip(ring(shape, d, y), ring(shape, d + tier.depth, y), 0.25))
  }
  const dEnd = tier.d0 + tier.rows * tier.depth
  const yLast = tier.y0 + (tier.rows - 1) * tier.rise
  parts.push(strip(ring(shape, dEnd, yLast), ring(shape, dEnd, yLast + parapet), 0.25))
  return parts
}

// Hauteur et distance du haut d'un niveau
export function tierEnd(tier) {
  return { d: tier.d0 + tier.rows * tier.depth, y: tier.y0 + (tier.rows - 1) * tier.rise }
}

// Matrice d'une poutre (boîte de section 1 × 1) tendue entre deux points.
const dummy = new THREE.Object3D()
export function beamMatrix(from, to, width, height = width) {
  const a = new THREE.Vector3(...from)
  const b = new THREE.Vector3(...to)
  dummy.position.copy(a).add(b).multiplyScalar(0.5)
  dummy.lookAt(b)
  dummy.scale.set(width, height, a.distanceTo(b))
  dummy.updateMatrix()
  return dummy.matrix.clone()
}
