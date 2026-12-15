// Génère api/sql/estadioso.sql : le schéma, puis les stades, blocs et rangs
// calculés par le même code que la 3D (src/stadium), puis les matchs.
// La base et le stade 3D ont ainsi exactement les mêmes places.
//
// Lancer depuis frontend/ : npm run export-sql

import { readFileSync, writeFileSync } from 'node:fs'
import { buildBlocks } from '../src/stadium/data.js'
import { STADIUMS } from '../src/stadium/stadiums.js'

const sqlDir = new URL('../../api/sql/', import.meta.url)
const quote = (value) => `'${String(value).replaceAll("'", "''")}'`

const lines = [readFileSync(new URL('schema.sql', sqlDir), 'utf8').trimEnd(), '']
lines.push('-- Stades, blocs et rangs : générés par frontend/scripts/export-sql.mjs, ne pas modifier à la main.')

lines.push('INSERT INTO stades (id, nom, style) VALUES')
lines.push(STADIUMS.map((s) => `  (${quote(s.id)}, ${quote(s.name)}, ${quote(s.style)})`).join(',\n') + ';')

let seatCount = 0
for (const stadium of STADIUMS) {
  const blocks = buildBlocks(stadium)
  const blockRows = []
  const rowRows = []
  for (const block of blocks) {
    blockRows.push(`  (${quote(stadium.id)}, ${block.number}, ${block.level}, ${quote(block.stand)}, ${quote(block.category)})`)
    const placesByRow = new Map()
    for (const seat of block.seats) {
      placesByRow.set(seat.row, Math.max(placesByRow.get(seat.row) ?? 0, seat.number))
    }
    for (const [row, places] of placesByRow) {
      rowRows.push(`  (${quote(stadium.id)}, ${block.number}, ${row}, ${places})`)
      seatCount += places
    }
  }
  lines.push('', `-- ${stadium.name}`)
  lines.push('INSERT INTO blocs (stade_id, numero, niveau, tribune, categorie_id) VALUES')
  lines.push(blockRows.join(',\n') + ';')
  lines.push('INSERT INTO rangs (stade_id, bloc, rang, places) VALUES')
  lines.push(rowRows.join(',\n') + ';')
}

lines.push('', readFileSync(new URL('matchs.sql', sqlDir), 'utf8').trimEnd(), '', 'SET FOREIGN_KEY_CHECKS = 1;', '')
writeFileSync(new URL('estadioso.sql', sqlDir), lines.join('\n'))
console.log(`api/sql/estadioso.sql écrit : ${STADIUMS.length} stades, ${seatCount.toLocaleString('fr-FR')} places.`)
