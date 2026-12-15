// Réglages communs et génération des sièges d'un stade.
// La même fonction servira plus tard à remplir la base (étape 2).
import { pointAt, sampleCurve } from './geometry.js'
import { FONT } from './stadiums.js'

export const PITCH = { length: 105, width: 68 } // mètres

export const SECTORS = 24 // blocs par niveau
export const AISLE = 1.1 // largeur des escaliers entre deux blocs (m)
export const SEAT_SPACING = 0.55 // largeur d'une place (m)
export const EYE_HEIGHT = 1.15 // hauteur des yeux d'un spectateur assis (m)
export const INTRO_POSITION = [330, 230, 430] // caméra au chargement, avant le travelling d'entrée

export const CATEGORIES = {
  vip: { label: 'VIP', price: 1200, color: '#f2c14e' },
  premium: { label: 'Premium', price: 800, color: '#b48cf7' },
  standard: { label: 'Standard', price: 400, color: '#4fa3f7' },
  eco: { label: 'Économique', price: 200, color: '#43d08a' },
}

export const STATUS_COLORS = {
  reserved: '#2b2f38',
  mine: '#22d3ee',
  hover: '#ffffff',
  selected: '#ff7a1a',
}

// État d'une place : 'libre', 'vendu', 'bloque' (par quelqu'un d'autre) ou 'moi' (bloquée pour vous)
export const isTaken = (seat) => seat.status === 'vendu' || seat.status === 'bloque'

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

function standName(shape, x, z) {
  if (Math.abs(x) / shape.a > Math.abs(z) / shape.b) return x > 0 ? 'Tribune Est' : 'Tribune Ouest'
  return z > 0 ? 'Tribune Sud' : 'Tribune Nord'
}

// Générateur pseudo-aléatoire déterministe : les mêmes sièges sont pris à chaque chargement.
function mulberry32(seed) {
  return function () {
    seed |= 0
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Le nom du stade écrit avec les sièges, en haut de la tribune nord du niveau 2.
// Renvoie la couleur du point de lettre sous le siège, le fond du cadre, ou null hors du cadre.
const PIXEL_SEATS = 3 // un point de lettre = 3 sièges de large…
const PIXEL_ROWS = 2 // … et 2 rangs de haut
const TEXT_TOP_GAP = 3 // rangs libres au-dessus du texte

function textPixel(stadium, tier, row, u) {
  const text = stadium.seats.text
  if (tier.level !== 2 || !text) return null
  const columns = text.length * 6 - 1
  const pixelWidth = PIXEL_SEATS * 0.55
  const col = Math.floor(u / pixelWidth + columns / 2)
  const fromTop = tier.rows - 1 - row - TEXT_TOP_GAP
  const line = Math.floor(fromTop / PIXEL_ROWS)
  if (col < 0 || col >= columns || fromTop < 0 || line >= 5) return null
  const letter = FONT[text[Math.floor(col / 6)]]
  const on = letter && col % 6 < 5 && letter[line][col % 6] === '#'
  return on ? 'text' : 'background'
}

function realColor(stadium, tier, row, u, category, y, maxY, random) {
  const palette = stadium.seats
  const pixel = textPixel(stadium, tier, row, u)
  if (pixel === 'text') return palette.textColor
  if (pixel === 'background') return palette.base
  if (category === 'vip' && palette.vip) return palette.vip
  if (palette.mosaic) {
    // plus de sièges foncés en bas, plus de clairs en haut
    const share = 0.75 - 0.6 * (y / maxY)
    return random() < share ? palette.mosaic : palette.base
  }
  if (tier.level === 1 && palette.lower) return palette.lower
  return palette.base
}

export function buildBlocks(stadium) {
  const mosaicRandom = mulberry32(99)
  const blocks = new Map()
  const top = stadium.tiers[stadium.tiers.length - 1]
  const maxY = top.y0 + top.rows * top.rise

  for (const tier of stadium.tiers) {
    for (let r = 0; r < tier.rows; r++) {
      const d = tier.d0 + (r + 0.5) * tier.depth
      const y = tier.y0 + r * tier.rise
      const curve = sampleCurve(stadium.shape, d)
      const count = Math.floor(curve.total / SEAT_SPACING)
      const spacing = curve.total / count
      const sectorLength = curve.total / SECTORS
      // On commence un demi-bloc avant l'axe est, pour qu'un bloc soit centré sur chaque tribune.
      const start = -sectorLength / 2
      // milieu de la tribune nord, pour y écrire le nom du stade
      const northCenter = 0.75 * curve.total - start

      for (let i = 0; i < count; i++) {
        const along = (i + 0.5) * spacing
        const k = Math.floor(along / sectorLength)
        const inSector = along - k * sectorLength
        if (inSector < AISLE / 2 || inSector > sectorLength - AISLE / 2) continue

        const number = tier.level * 100 + k + 1
        let block = blocks.get(number)
        if (!block) {
          const middle = pointAt(curve, start + (k + 0.5) * sectorLength)
          const stand = standName(stadium.shape, middle.x, middle.z)
          block = {
            id: String(number),
            number,
            level: tier.level,
            stand,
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
          status: 'libre',
          realColor: realColor(stadium, tier, r, along - northCenter, block.category, y, maxY, mosaicRandom),
        })
      }
    }
  }

  return [...blocks.values()].map((block) => {
    delete block.rowCounters
    return block
  })
}

// Hors ligne (API injoignable) : on simule des ventes pour que le stade ne soit pas vide.
export function simulateSales(blocks, share = 0.42) {
  const random = mulberry32(2026)
  return blocks.map((block) => ({
    ...block,
    seats: block.seats.map((seat) => ({ ...seat, status: random() < share ? 'vendu' : 'libre' })),
  }))
}

// En ligne : l'API renvoie, pour chaque rang (« 105-R12 »), une chaîne d'un caractère par place :
// 0 libre, 1 vendue, 2 bloquée par quelqu'un d'autre, 3 bloquée pour vous.
const STATUS_BY_CODE = { 0: 'libre', 1: 'vendu', 2: 'bloque', 3: 'moi' }

export function applySeatState(blocks, etat) {
  return blocks.map((block) => {
    let changed = false
    const seats = block.seats.map((seat) => {
      const row = etat[`${block.number}-R${seat.row}`]
      const status = (row && STATUS_BY_CODE[row[seat.number - 1]]) || 'libre'
      if (status === seat.status) return seat
      changed = true
      return { ...seat, status }
    })
    // un bloc sans changement garde le même objet : React ne le redessine pas
    return changed ? { ...block, seats } : block
  })
}
