// Vue de dessus des blocs, calculée à partir des sièges générés par stadium/data.js.
import { PITCH } from '../stadium/data.js'

// Orientation : paysage (axe du terrain horizontal) ou portrait (axe vertical, pour les téléphones).
// x et z sont les coordonnées au sol de la 3D ; z positif = tribune Sud.
export const projector = (portrait) => (portrait ? ([x, z]) => [z, -x] : ([x, z]) => [x, z])

// Contour de chaque bloc : le premier rang dans un sens, le dernier rang dans l'autre.
export function blockShapes(blocks, project) {
  return blocks.map((block) => {
    let first = Infinity
    let last = -Infinity
    let cx = 0
    let cz = 0
    for (const seat of block.seats) {
      first = Math.min(first, seat.row)
      last = Math.max(last, seat.row)
      cx += seat.position[0]
      cz += seat.position[2]
    }
    const row = (r) =>
      block.seats
        .filter((s) => s.row === r)
        .sort((a, b) => a.number - b.number)
        .map((s) => project([s.position[0], s.position[2]]))
    const points = [...row(first), ...row(last).reverse()]
    const center = project([cx / block.seats.length, cz / block.seats.length])
    return { block, points, center }
  })
}

export function bounds(shapes, margin = 4) {
  let minX = Infinity
  let minY = Infinity
  let maxX = -Infinity
  let maxY = -Infinity
  for (const { points } of shapes) {
    for (const [x, y] of points) {
      minX = Math.min(minX, x)
      minY = Math.min(minY, y)
      maxX = Math.max(maxX, x)
      maxY = Math.max(maxY, y)
    }
  }
  return { x: minX - margin, y: minY - margin, width: maxX - minX + 2 * margin, height: maxY - minY + 2 * margin }
}

// Le terrain et ses lignes, en segments [x1, z1, x2, z2] dans les coordonnées au sol
export function pitchLines() {
  const L = PITCH.length / 2
  const W = PITCH.width / 2
  const box = (side) => {
    const x0 = side * L
    const x1 = side * (L - 16.5)
    return [
      [x0, -20.15, x1, -20.15],
      [x1, -20.15, x1, 20.15],
      [x1, 20.15, x0, 20.15],
    ]
  }
  return [
    [-L, -W, L, -W],
    [L, -W, L, W],
    [L, W, -L, W],
    [-L, W, -L, -W],
    [0, -W, 0, W],
    ...box(1),
    ...box(-1),
  ]
}
