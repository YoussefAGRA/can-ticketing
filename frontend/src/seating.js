// Recherche des meilleures places libres, à partir des sièges générés par stadium/data.js.

// Les N meilleures places libres côte à côte : même bloc, même rang, numéros qui se suivent
// (deux blocs voisins sont séparés par un escalier). category : 'vip', 'premium'… ou null pour toutes.
// Les meilleures sont les plus centrées face au terrain (près de la ligne médiane, x proche de 0)
// et à mi-hauteur de leur tribune. Renvoie { block, seats } ou null.
export function findBestSeats(stadium, blocks, { count, category = null }) {
  let best = null
  for (const block of blocks) {
    if (category && block.category !== category) continue
    const tier = stadium.tiers.find((t) => t.level === block.level)
    const middleRow = (tier.rows + 1) / 2

    const rows = new Map()
    for (const seat of block.seats) {
      if (!rows.has(seat.row)) rows.set(seat.row, [])
      rows.get(seat.row).push(seat)
    }

    for (const [row, seats] of rows) {
      seats.sort((a, b) => a.number - b.number)
      const height = Math.abs(row - middleRow) / tier.rows // 0 à mi-hauteur, 0,5 en bas ou en haut
      let run = 0
      for (let i = 0; i < seats.length; i++) {
        const free = seats[i].status === 'libre'
        const follows = i > 0 && seats[i].number === seats[i - 1].number + 1
        run = free ? (follows ? run + 1 : 1) : 0
        if (run < count) continue
        const group = seats.slice(i - count + 1, i + 1)
        const x = group.reduce((sum, s) => sum + s.position[0], 0) / count
        const score = Math.abs(x) / stadium.shape.a + 0.5 * height + 0.02 * (block.level - 1)
        if (!best || score < best.score) best = { score, block, seats: group }
      }
    }
  }
  return best && { block: best.block, seats: best.seats }
}

// « Places 12 à 13 » ou « Place 12 »
export function seatRange(seats) {
  if (seats.length === 1) return `Place ${seats[0].number}`
  return `Places ${seats[0].number} à ${seats[seats.length - 1].number}`
}
