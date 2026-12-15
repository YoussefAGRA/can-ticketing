import { useEffect, useMemo, useRef, useState } from 'react'
import { formatPrice } from '../format.js'
import { useMediaQuery } from '../hooks.js'
import { CATEGORIES, isTaken, STATUS_COLORS } from '../stadium/data.js'
import { blockShapes, bounds, pitchLines, projector } from './geometry2d.js'
import './Plan2D.css'

const STAND_LABELS = [
  { text: 'TRIBUNE NORD', at: [0, -37.5] },
  { text: 'TRIBUNE SUD', at: [0, 37.5] },
  { text: 'EST', at: [56.5, 0] },
  { text: 'OUEST', at: [-56.5, 0] },
]

function blockStats(block) {
  let free = 0
  let mine = 0
  for (const seat of block.seats) {
    if (seat.status === 'libre') free++
    else if (seat.status === 'moi') mine++
  }
  return { free, mine, total: block.seats.length }
}

// Vue de dessus : un polygone par bloc, coloré par catégorie, plus pâle quand il reste peu de places
function StadiumMap({ stadium, blocks, category, selectedBlockId, returnTo, onOpenBlock }) {
  const svg = useRef(null)
  const portrait = useMediaQuery('(max-width: 640px)')
  const project = useMemo(() => projector(portrait), [portrait])
  const shapes = useMemo(() => blockShapes(blocks, project), [blocks, project])
  const box = useMemo(() => bounds(shapes), [shapes])
  const lines = useMemo(() => pitchLines().map(([x1, z1, x2, z2]) => [...project([x1, z1]), ...project([x2, z2])]), [project])
  const centre = project([0, 0])

  // retour d'un bloc (Échap ou « Tous les blocs ») : le focus revient sur ce bloc
  useEffect(() => {
    const id = returnTo.current
    if (!id || (document.activeElement && document.activeElement !== document.body)) return
    svg.current?.querySelector(`[data-block="${CSS.escape(String(id))}"]`)?.focus({ preventScroll: true })
  }, [returnTo])

  return (
    <div className="plan-map">
      <svg
        ref={svg}
        viewBox={`${box.x} ${box.y} ${box.width} ${box.height}`}
        role="group"
        aria-label={`Plan du stade ${stadium.name} vu de dessus : choisissez un bloc`}
      >
        <g aria-hidden="true">
          {lines.map(([x1, y1, x2, y2], i) => (
            <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} className="pitch-line" />
          ))}
          <circle cx={centre[0]} cy={centre[1]} r={9.15} className="pitch-line" />
          {STAND_LABELS.map(({ text, at }) => {
            const [x, y] = project(at)
            const vertical = Math.abs(x - centre[0]) > Math.abs(y - centre[1])
            return (
              <text
                key={text}
                x={x}
                y={y}
                className="stand-label"
                transform={vertical ? `rotate(${x > centre[0] ? 90 : -90} ${x} ${y})` : undefined}
              >
                {text}
              </text>
            )
          })}
        </g>
        {shapes.map(({ block, points, center }) => {
          const stats = blockStats(block)
          const dimmed = category !== null && block.category !== category
          const color = stats.free === 0 ? STATUS_COLORS.reserved : CATEGORIES[block.category].color
          const opacity = dimmed ? 0.14 : stats.free === 0 ? 1 : 0.3 + 0.7 * Math.min(1, (stats.free / stats.total) * 1.5)
          const classes = ['plan-block']
          if (stats.mine) classes.push('mine')
          if (block.id === selectedBlockId) classes.push('current')
          const label =
            `Bloc ${block.number}, ${block.stand}, niveau ${block.level}, ${CATEGORIES[block.category].label}, ` +
            `${stats.free} places libres sur ${stats.total}` +
            (stats.mine ? `, dont ${stats.mine} bloquée${stats.mine > 1 ? 's' : ''} pour vous` : '')
          const open = () => onOpenBlock(block.id)
          return (
            <g
              key={block.id}
              data-block={block.id}
              className={classes.join(' ')}
              role="button"
              tabIndex={0}
              aria-label={label}
              onClick={open}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault()
                  open()
                }
              }}
            >
              <title>{label}</title>
              <polygon points={points.map((p) => p.join(',')).join(' ')} fill={color} fillOpacity={opacity} />
              <text x={center[0]} y={center[1]} className={dimmed ? 'block-number dimmed' : 'block-number'}>
                {block.number}
              </text>
            </g>
          )
        })}
      </svg>
      <p className="plan-legend">
        Couleur : catégorie · plus pâle : moins de places libres · gris foncé : complet · contour bleu : vos places.
        Cliquez sur un bloc pour choisir vos places.
      </p>
    </div>
  )
}

const seatState = (seat) => (seat.status === 'moi' ? 'moi' : isTaken(seat) ? 'prise' : 'libre')
const STATE_LABEL = { libre: 'libre', prise: 'déjà prise', moi: 'bloquée pour vous' }

// Grille rangs × places d'un bloc. Une seule place est atteignable au clavier (Tab),
// les flèches déplacent la sélection, Entrée choisit.
function BlockGrid({ block, selectedId, highlighted, priceOf, onSelectSeat, onBack }) {
  const buttons = useRef(new Map())
  const grid = useRef(null)
  const [focusId, setFocusId] = useState(null)
  const category = CATEGORIES[block.category]

  // du rang le plus haut (en haut) au rang 1, au bord du terrain (en bas)
  const rows = useMemo(() => {
    const map = new Map()
    for (const seat of block.seats) {
      if (!map.has(seat.row)) map.set(seat.row, [])
      map.get(seat.row).push(seat)
    }
    return [...map.entries()]
      .sort((a, b) => b[0] - a[0])
      .map(([row, seats]) => ({ row, seats: seats.sort((a, b) => a.number - b.number) }))
  }, [block])
  const stats = blockStats(block)

  const inBlock = (id) => id && block.seats.some((s) => s.id === id)
  const firstPicked = block.seats.find((s) => highlighted?.has(s.id))
  const activeId =
    (inBlock(focusId) && focusId) ||
    (inBlock(selectedId) && selectedId) ||
    firstPicked?.id ||
    block.seats.find((s) => s.status === 'libre')?.id ||
    block.seats[0]?.id

  // places proposées ou choisie : amenées à l'écran
  const target = firstPicked?.id ?? (inBlock(selectedId) ? selectedId : null)
  useEffect(() => {
    if (target) buttons.current.get(target)?.scrollIntoView({ block: 'nearest', inline: 'center' })
  }, [target])

  // bloc ouvert depuis le plan : le focus passe dans la grille (sans voler celui d'un autre contrôle)
  useEffect(() => {
    if (document.activeElement && document.activeElement !== document.body) return
    grid.current?.querySelector('button[tabindex="0"]')?.focus()
  }, [])

  function moveFrom(id, key) {
    const r = rows.findIndex((row) => row.seats.some((s) => s.id === id))
    if (r < 0) return null
    const seats = rows[r].seats
    const i = seats.findIndex((s) => s.id === id)
    const along = (to) => to.seats[Math.round((i * (to.seats.length - 1)) / Math.max(1, seats.length - 1))]
    switch (key) {
      case 'ArrowLeft':
        return seats[Math.max(0, i - 1)]
      case 'ArrowRight':
        return seats[Math.min(seats.length - 1, i + 1)]
      case 'ArrowUp':
        return r > 0 ? along(rows[r - 1]) : null
      case 'ArrowDown':
        return r < rows.length - 1 ? along(rows[r + 1]) : null
      case 'Home':
        return seats[0]
      case 'End':
        return seats[seats.length - 1]
      default:
        return null
    }
  }

  function onKeyDown(e) {
    if (!['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    const next = moveFrom(activeId, e.key)
    if (!next) return
    setFocusId(next.id)
    buttons.current.get(next.id)?.focus()
  }

  return (
    <div className="block-view">
      <div className="block-head">
        <button type="button" className="button secondary small" onClick={onBack}>
          ← Tous les blocs
        </button>
        <div>
          <h2>{block.label}</h2>
          <p>
            <span className="dot" style={{ background: category.color }} aria-hidden="true" />
            {category.label} · {formatPrice(priceOf(block.category))} · {stats.free} places libres sur {stats.total}
          </p>
        </div>
      </div>
      <ul className="seat-legend" aria-label="Légende">
        <li>
          <span className="seat-dot libre sample" style={{ '--seat': category.color }} aria-hidden="true" />
          Libre
        </li>
        <li>
          <span className="seat-dot prise sample" aria-hidden="true" />
          Prise
        </li>
        <li>
          <span className="seat-dot moi sample" aria-hidden="true" />
          Bloquée pour vous
        </li>
        <li>
          <span className="seat-dot libre picked sample" aria-hidden="true" />
          Choisie
        </li>
      </ul>
      <p className="grid-help muted">
        Rang 1 en bas, au bord du terrain. Au clavier : flèches pour se déplacer, Entrée pour choisir, Échap pour revenir.
      </p>
      <div className="seat-grid-scroll">
        <div ref={grid} className="seat-grid" role="group" aria-label={`Places du bloc ${block.number}`} onKeyDown={onKeyDown}>
          {rows.map(({ row, seats }) => (
            <div key={row} className="seat-row" role="group" aria-label={`Rang ${row}`}>
              <span className="row-label" aria-hidden="true">
                R{row}
              </span>
              <div className="row-seats">
                {seats.map((seat) => {
                  const state = seatState(seat)
                  const picked = seat.id === selectedId || highlighted?.has(seat.id)
                  return (
                    <button
                      key={seat.id}
                      ref={(el) => {
                        if (el) buttons.current.set(seat.id, el)
                        else buttons.current.delete(seat.id)
                      }}
                      type="button"
                      className={`seat-dot ${state}${picked ? ' picked' : ''}`}
                      style={state === 'libre' ? { '--seat': category.color } : undefined}
                      tabIndex={seat.id === activeId ? 0 : -1}
                      aria-label={`Rang ${seat.row}, place ${seat.number}, ${STATE_LABEL[state]}${picked ? ', choisie' : ''}`}
                      aria-disabled={state === 'prise' || undefined}
                      onFocus={() => setFocusId(seat.id)}
                      onClick={() => state !== 'prise' && onSelectSeat({ seat, block })}
                    >
                      {seat.number}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
          <p className="pitch-side" aria-hidden="true">
            ▼ Terrain
          </p>
        </div>
      </div>
    </div>
  )
}

// Plan 2D de secours : vue de dessus des blocs, puis grille des places du bloc choisi.
export function Plan2D({ stadium, blocks, category, selected, highlighted, openBlockId, priceOf, onOpenBlock, onSelectSeat }) {
  const lastOpen = useRef(null)
  useEffect(() => {
    if (openBlockId) lastOpen.current = openBlockId
  }, [openBlockId])
  const block = openBlockId ? blocks.find((b) => b.id === openBlockId) : null
  if (block) {
    return (
      <BlockGrid
        block={block}
        selectedId={selected?.seat.id ?? null}
        highlighted={highlighted?.blockId === block.id ? highlighted.ids : null}
        priceOf={priceOf}
        onSelectSeat={onSelectSeat}
        onBack={() => onOpenBlock(null)}
      />
    )
  }
  return (
    <StadiumMap
      stadium={stadium}
      blocks={blocks}
      category={category}
      selectedBlockId={selected?.block.id ?? null}
      returnTo={lastOpen}
      onOpenBlock={onOpenBlock}
    />
  )
}
