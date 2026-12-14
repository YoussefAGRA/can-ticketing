// Les trois stades de la démo ESTADIOSO. Tous sont des créations originales :
// ils reprennent des idées d'architecture, pas un vrai stade.
//
// shape : contour du premier rang (super-ellipse, n grand = plus rectangulaire)
// tiers : les deux niveaux de gradins ; d0 = distance au contour, y0 = hauteur du premier rang
// vip : niveau vitré entre les deux tribunes, avec l'écran circulaire
// roof : toit, du bord intérieur (dInner, yInner) au bord extérieur (dOuter, yOuter)
// seats : couleurs réelles des sièges et nom écrit avec les sièges en tribune nord

export const STADIUMS = [
  {
    id: 'rubis',
    name: 'Arena Rubis',
    style: 'Bol épuré',
    shape: { a: 60, b: 41, n: 3.2 },
    tiers: [
      { level: 1, d0: 0, rows: 20, depth: 0.85, rise: 0.42, y0: 1.2, baseY: 0 },
      { level: 2, d0: 17.8, rows: 22, depth: 0.85, rise: 0.55, y0: 14, baseY: 9.6 },
    ],
    vip: { d: 17, floorY: 9.6, screenY: [9.75, 10.65], glassY: [10.8, 13.7] },
    roof: { dInner: 4, yInner: 36, dOuter: 41, yOuter: 33.5, color: '#f1f3f6', beams: 120 },
    facade: { type: 'glass', d: 41.5, height: 33.5 },
    masts: 0,
    towers: 0,
    seats: { base: '#b3142b', lower: '#c21a31', vip: '#6e0c18', text: 'RUBIS', textColor: '#f4f4f4' },
    accent: '#ff4d5e',
    crowd: ['#c21a31', '#c21a31', '#ffffff', '#1b1b1f'],
    overview: [150, 115, 175],
  },
  {
    id: 'azur',
    name: 'Stade Azur',
    style: 'Toit sur mâts',
    shape: { a: 62, b: 43, n: 4.5 },
    tiers: [
      { level: 1, d0: 0, rows: 18, depth: 0.85, rise: 0.4, y0: 1.2, baseY: 0 },
      { level: 2, d0: 16.2, rows: 26, depth: 0.85, rise: 0.56, y0: 13, baseY: 8.6 },
    ],
    vip: { d: 15.3, floorY: 8.6, screenY: [8.75, 9.65], glassY: [9.8, 12.7] },
    roof: { dInner: 6, yInner: 40, dOuter: 40, yOuter: 37.5, color: '#dfe4ea', beams: 80 },
    facade: { type: 'panels', d: 39.5, height: 37.5 },
    masts: 8,
    towers: 4,
    seats: { base: '#5bb0ea', lower: '#2f86d1', vip: '#1d3d6b', text: 'AZUR', textColor: '#ffffff' },
    accent: '#5bd0ff',
    crowd: ['#5bb0ea', '#5bb0ea', '#ffffff', '#1d3d6b'],
    overview: [160, 125, 190],
  },
  {
    id: 'plata',
    name: 'Estadio Plata',
    style: 'Façade en rubans',
    shape: { a: 61, b: 42, n: 5 },
    tiers: [
      { level: 1, d0: 0, rows: 22, depth: 0.85, rise: 0.42, y0: 1.2, baseY: 0 },
      { level: 2, d0: 19.5, rows: 24, depth: 0.85, rise: 0.58, y0: 15, baseY: 10.4 },
    ],
    vip: { d: 18.7, floorY: 10.4, screenY: [10.55, 11.45], glassY: [11.6, 14.6] },
    roof: { dInner: 3, yInner: 41, dOuter: 43, yOuter: 39, color: '#e8ebef', beams: 160 },
    facade: { type: 'ribbons', d: 43.5, height: 39 },
    masts: 0,
    towers: 0,
    seats: { base: '#dfe3e8', mosaic: '#1f2f5c', vip: '#1f2f5c', text: 'PLATA', textColor: '#1f2f5c' },
    accent: '#7fd4ff',
    crowd: ['#ffffff', '#ffffff', '#1f2f5c', '#e6c35c'],
    overview: [155, 125, 190],
  },
]

// Alphabet de 5 × 5 points pour écrire le nom du stade avec les sièges
export const FONT = {
  A: [' ### ', '#   #', '#####', '#   #', '#   #'],
  B: ['#### ', '#   #', '#### ', '#   #', '#### '],
  I: ['#####', '  #  ', '  #  ', '  #  ', '#####'],
  L: ['#    ', '#    ', '#    ', '#    ', '#####'],
  P: ['#### ', '#   #', '#### ', '#    ', '#    '],
  R: ['#### ', '#   #', '#### ', '#  # ', '#   #'],
  S: [' ####', '#    ', ' ### ', '    #', '#### '],
  T: ['#####', '  #  ', '  #  ', '  #  ', '  #  '],
  U: ['#   #', '#   #', '#   #', '#   #', ' ### '],
  Z: ['#####', '   # ', '  #  ', ' #   ', '#####'],
}
