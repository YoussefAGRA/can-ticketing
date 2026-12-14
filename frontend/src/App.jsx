import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Stadium } from './stadium/Stadium.jsx'
import { Lighting } from './stadium/Lighting.jsx'
import { CameraRig } from './stadium/CameraRig.jsx'
import { buildBlocks, CATEGORIES, INTRO_POSITION, STATUS_COLORS } from './stadium/data.js'
import { STADIUMS } from './stadium/stadiums.js'
import './App.css'

const formatPrice = (amount) => `${new Intl.NumberFormat('fr-FR').format(amount)} MAD`

// Téléphone ou petit écran : on démarre en mode économie
const smallDevice = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820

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
  const [stadiumId, setStadiumId] = useState(STADIUMS[0].id)
  const stadium = STADIUMS.find((s) => s.id === stadiumId)
  const blocks = useMemo(() => buildBlocks(stadium), [stadium])
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [night, setNight] = useState(true)
  const [view, setView] = useState('reelle')
  const [quality, setQuality] = useState(() => (smallDevice() ? 'economie' : 'haute'))
  const autoAdjusted = useRef(false)

  const onHover = useCallback((info) => setHovered(info), [])
  const onSelect = useCallback((info) => setSelected(info), [])

  function chooseStadium(id) {
    setSelected(null)
    setHovered(null)
    setStadiumId(id)
  }

  // Échap : retour à la vue d'ensemble
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && setSelected(null)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  // Places libres par catégorie, pour la légende
  const freeSeats = useMemo(() => {
    const count = {}
    let total = 0
    for (const block of blocks) {
      total += block.seats.length
      count[block.category] = (count[block.category] ?? 0) + block.seats.filter((s) => !s.reserved).length
    }
    return { count, total }
  }, [blocks])

  return (
    <div className="app">
      <Canvas shadows camera={{ position: INTRO_POSITION, fov: 45, near: 0.1, far: 3000 }} dpr={quality === 'haute' ? [1, 1.5] : 1}>
        {/* si l'appareil peine, on passe tout seul en mode économie (une seule fois) */}
        <PerformanceMonitor
          onDecline={() => {
            if (autoAdjusted.current) return
            autoAdjusted.current = true
            setQuality('economie')
          }}
        />
        <Lighting stadium={stadium} night={night} quality={quality} />
        <Stadium
          stadium={stadium}
          blocks={blocks}
          view={view}
          night={night}
          quality={quality}
          selectedId={selected?.seat.id ?? null}
          focus={selected?.seat.position ?? null}
          onHover={onHover}
          onSelect={onSelect}
        />
        <OrbitControls makeDefault enablePan={false} enableDamping />
        <CameraRig key={stadium.id} seat={selected?.seat.position ?? null} overview={stadium.overview} />
      </Canvas>

      <header className="topbar">
        <div className="brand">
          ESTADIOSO <span>Prototype 3D</span>
        </div>
        <nav className="stadiums" aria-label="Choisir le stade">
          {STADIUMS.map((s) => (
            <button
              key={s.id}
              type="button"
              className={s.id === stadium.id ? 'stadium active' : 'stadium'}
              aria-pressed={s.id === stadium.id}
              onClick={() => chooseStadium(s.id)}
            >
              <strong>{s.name}</strong>
              <span>{s.style}</span>
            </button>
          ))}
        </nav>
        <div className="toggles">
          <div className="segmented" role="group" aria-label="Couleurs des sièges">
            <button type="button" aria-pressed={view === 'reelle'} onClick={() => setView('reelle')}>
              Vue réelle
            </button>
            <button type="button" aria-pressed={view === 'billetterie'} onClick={() => setView('billetterie')}>
              Vue billetterie
            </button>
          </div>
          <button type="button" className="pill" onClick={() => setNight((n) => !n)}>
            {night ? '☀ Jour' : '☾ Nuit'}
          </button>
          <button
            type="button"
            className="pill"
            onClick={() => setQuality((q) => (q === 'haute' ? 'economie' : 'haute'))}
          >
            Qualité : {quality === 'haute' ? 'haute' : 'économie'}
          </button>
        </div>
      </header>

      <aside className="panel legend">
        <h3>
          {stadium.name} · {freeSeats.total.toLocaleString('fr-FR')} places
        </h3>
        <ul>
          {Object.entries(CATEGORIES).map(([key, category]) => (
            <li key={key}>
              <span className="dot" style={{ background: category.color }} />
              <span className="grow">{category.label}</span>
              <span>{formatPrice(category.price)}</span>
              <span className="muted">{(freeSeats.count[key] ?? 0).toLocaleString('fr-FR')} libres</span>
            </li>
          ))}
          <li>
            <span className="dot" style={{ background: STATUS_COLORS.reserved }} />
            <span className="grow">Déjà vendue</span>
          </li>
        </ul>
        {view === 'reelle' && (
          <p className="note">Vue réelle : les sièges ont les couleurs du stade. La vue billetterie montre les catégories.</p>
        )}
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
              {hovered.seat.reserved ? 'Déjà vendue' : 'Libre · cliquez pour voir depuis cette place'}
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
