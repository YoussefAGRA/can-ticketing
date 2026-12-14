// Réglages et données du stade de démo ESTADIOSO.
// Tout est généré ici : la même source servira plus tard à remplir la base (étape 2).
import { pointAt, sampleCurve } from './geometry.js'

export const PITCH = { length: 105, width: 68 } // mètres

// Contour du premier rang : un « super-ellipse » (rectangle aux coins très arrondis).
export const BOWL = { a: 61, b: 42, n: 4 }

// Les deux niveaux de tribunes. d0 = distance du premier rang au contour du bol.
export const TIERS = [
  { level: 1, d0: 0, rows: 20, depth: 0.85, rise: 0.42, y0: 1.2, baseY: 0 },
  { level: 2, d0: 17.8, rows: 22, depth: 0.85, rise: 0.55, y0: 14, baseY: 9.6 },
]

export const VIP_LEVEL = { d: 17, floorY: 9.6, screenY: [9.75, 10.65], glassY: [10.8, 13.7] }
export const ROOF = { dInner: 5, yInner: 37, dOuter: 41, yOuter: 33.5 }
export const FACADE = { d: 41.5, height: 33.5 }

export const SECTORS = 24 // blocs par niveau
export const AISLE = 1.1 // largeur des escaliers entre deux blocs (m)
export const SEAT_SPACING = 0.55 // largeur d'une place (m)
export const EYE_HEIGHT = 1.15 // hauteur des yeux d'un spectateur assis (m)

export const OVERVIEW_POSITION = [150, 125, 185] // caméra en vue d'ensemble
export const INTRO_POSITION = [330, 230, 430] // caméra au chargement, avant le travelling d'entrée

export const CATEGORIES = {
  vip: { label: 'VIP', price: 1200, color: '#e0b84a' },
  premium: { label: 'Premium', price: 800, color: '#a06ee0' },
  standard: { label: 'Standard', price: 400, color: '#3d8bd9' },
  eco: { label: 'Économique', price: 200, color: '#3fae6a' },
}

export const STATUS_COLORS = {
  reserved: '#3d424d',
  hover: '#ffffff',
  selected: '#ff7a1a',
}

function categoryFor(level, x, z) {
  const ax = Math.abs(x)
  const zone = ax < 24 ? 'centre' : ax < 48 ? 'cote' : 'virage'
  if (level === 1) {
    if (zone === 'centre') return z > 0 ? 'vip' : 'premium'
    if (zone === 'cote') return z > 0 ? 'premium' : 'standard'
    return 'standard'
  }
  if (zone === 'centre') return 'premium'
  if (zone === 'cote') return 'standard'
  return 'eco'
}

function standName(x, z) {
  if (Math.abs(x) / BOWL.a > Math.abs(z) / BOWL.b) return x > 0 ? 'Tribune Est' : 'Tribune Ouest'
  return z > 0 ? 'Tribune Sud' : 'Tribune Nord'
}

// Générateur pseudo-aléatoire déterministe : les mêmes sièges sont réservés à chaque chargement.
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function buildBlocks() {
  const random = mulberry32(2026)
  const blocks = new Map()

  for (const tier of TIERS) {
    for (let r = 0; r < tier.rows; r++) {
      const d = tier.d0 + (r + 0.5) * tier.depth
      const y = tier.y0 + r * tier.rise
      const curve = sampleCurve(BOWL, d)
      const count = Math.floor(curve.total / SEAT_SPACING)
      const spacing = curve.total / count
      const sectorLength = curve.total / SECTORS
      // On commence un demi-bloc avant l'axe est, pour qu'un bloc soit centré sur chaque tribune.
      const start = -sectorLength / 2

      for (let i = 0; i < count; i++) {
        const along = (i + 0.5) * spacing
        const k = Math.floor(along / sectorLength)
        const inSector = along - k * sectorLength
        if (inSector < AISLE / 2 || inSector > sectorLength - AISLE / 2) continue

        const number = tier.level * 100 + k + 1
        let block = blocks.get(number)
        if (!block) {
          const middle = pointAt(curve, start + (k + 0.5) * sectorLength)
          const stand = standName(middle.x, middle.z)
          block = {
            id: String(number),
            number,
            level: tier.level,
            label: `${stand} · Niveau ${tier.level} · Bloc ${number}`,
            category: categoryFor(tier.level, middle.x, middle.z),
            seats: [],
            rowCounters: {},
          }
          blocks.set(number, block)
        }

        const p = pointAt(curve, start + along)
        // le siège regarde vers l'intérieur du bol
        const inwardX = -p.tz
        const inwardZ = p.tx
        block.rowCounters[r] = (block.rowCounters[r] ?? 0) + 1
        const seatNumber = block.rowCounters[r]
        block.seats.push({
          id: `${number}-R${r + 1}-P${seatNumber}`,
          row: r + 1,
          number: seatNumber,
          position: [p.x, y, p.z],
          rotationY: Math.atan2(-inwardX, -inwardZ),
          reserved: random() < 0.4,
        })
      }
    }
  }

  return [...blocks.values()].map((block) => {
    delete block.rowCounters
    return block
  })
}
