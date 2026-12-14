import { useCallback, useEffect, useMemo, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls } from '@react-three/drei'
import { Stadium } from './stadium/Stadium.jsx'
import { Lighting } from './stadium/Lighting.jsx'
import { CameraRig } from './stadium/CameraRig.jsx'
import { buildBlocks, CATEGORIES, INTRO_POSITION, STATUS_COLORS } from './stadium/data.js'
import './App.css'

const formatPrice = (amount) => `${new Intl.NumberFormat('fr-FR').format(amount)} MAD`

function SeatInfo({ info }) {
  const { seat, block } = info
  const category = CATEGORIES[block.category]
  return (
    <>
      <h2>{block.label}</h2>
      <p>
        Rang {seat.row} · Place {seat.number}
      </p>
      <p>
        <span className="dot" style={{ background: category.color }} />
        {category.label} · {formatPrice(category.price)}
      </p>
    </>
  )
}

export default function App() {
  const blocks = useMemo(() => buildBlocks(), [])
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [night, setNight] = useState(true)

  const onHover = useCallback((info) => setHovered(info), [])
  const onSelect = useCallback((info) => setSelected(info), [])

  // Échap : retour à la vue d'ensemble
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Places libres par catégorie, pour la légende
  const freeSeats = useMemo(() => {
    const count = {}
    for (const block of blocks) {
      count[block.category] = (count[block.category] ?? 0) + block.seats.filter((s) => !s.reserved).length
    }
    return count
  }, [blocks])

  return (
    <div className="app">
      <Canvas shadows camera={{ position: INTRO_POSITION, fov: 45, near: 0.1, far: 3000 }} dpr={[1, 1.5]}>
        <Lighting night={night} />
        <Stadium
          blocks={blocks}
          night={night}
          selectedId={selected?.seat.id ?? null}
          onHover={onHover}
          onSelect={onSelect}
        />
        <OrbitControls makeDefault enablePan={false} enableDamping />
        <CameraRig seat={selected?.seat.position ?? null} />
      </Canvas>

      <header className="brand">
        ESTADIOSO <span>Prototype 3D</span>
      </header>

      <button type="button" className="mode" onClick={() => setNight((n) => !n)}>
        {night ? '☀ Passer en jour' : '☾ Passer en nuit'}
      </button>

      <aside className="panel legend">
        <h3>Catégories</h3>
        <ul>
          {Object.entries(CATEGORIES).map(([key, category]) => (
            <li key={key}>
              <span className="dot" style={{ background: category.color }} />
              <span className="grow">{category.label}</span>
              <span>{formatPrice(category.price)}</span>
              <span className="muted">{(freeSeats[key] ?? 0).toLocaleString('fr-FR')} libres</span>
            </li>
          ))}
          <li>
            <span className="dot" style={{ background: STATUS_COLORS.reserved }} />
            <span className="grow">Déjà réservée</span>
          </li>
        </ul>
      </aside>

      {selected ? (
        <aside className="panel seat">
          <p className="eyebrow">Vue depuis votre place</p>
          <SeatInfo info={selected} />
          <p className="muted">Glissez pour regarder autour de vous · Échap pour revenir</p>
          <button type="button" onClick={() => setSelected(null)}>
            Retour au stade
          </button>
        </aside>
      ) : (
        hovered && (
          <aside className="panel seat">
            <SeatInfo info={hovered} />
            <p className={hovered.seat.reserved ? 'status reserved' : 'status free'}>
              {hovered.seat.reserved ? 'Déjà réservée' : 'Libre · cliquez pour voir depuis cette place'}
            </p>
          </aside>
        )
      )}

      {!selected && !hovered && (
        <p className="hint">Glissez pour tourner autour du stade · molette pour zoomer · survolez un siège</p>
      )}
    </div>
  )
}
