import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Stadium } from './stadium/Stadium.jsx'
import { Lighting } from './stadium/Lighting.jsx'
import { CameraRig } from './stadium/CameraRig.jsx'
import { CATEGORIES, INTRO_POSITION, isTaken, STATUS_COLORS } from './stadium/data.js'
import { STADIUMS } from './stadium/stadiums.js'
import { useBilletterie } from './useBilletterie.js'
import './App.css'

const formatPrice = (amount) => `${new Intl.NumberFormat('fr-FR').format(amount)} MAD`
const formatKickoff = (text) =>
  new Intl.DateTimeFormat('fr-FR', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(text.replace(' ', 'T')))
const matchName = (m) => `${m.domicile.nom} – ${m.exterieur.nom}`

// Téléphone ou petit écran : on démarre en mode économie
const smallDevice = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820

function Countdown({ deadline }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(timer)
  }, [])
  const seconds = Math.max(0, Math.round((deadline - now) / 1000))
  return (
    <>
      {Math.floor(seconds / 60)} min {String(seconds % 60).padStart(2, '0')} s
    </>
  )
}

function SeatInfo({ info, price }) {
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
        {category.label} · {formatPrice(price)}
      </p>
    </>
  )
}

export default function App() {
  const [stadiumId, setStadiumId] = useState(STADIUMS[0].id)
  const stadium = STADIUMS.find((s) => s.id === stadiumId)
  const billetterie = useBilletterie(stadium)
  const { blocks, categories, cart, match, online } = billetterie
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [night, setNight] = useState(true)
  const [view, setView] = useState('reelle')
  const [quality, setQuality] = useState(() => (smallDevice() ? 'economie' : 'haute'))
  const autoAdjusted = useRef(false)

  const onHover = useCallback((info) => setHovered(info), [])
  const onSelect = useCallback((info) => setSelected(info), [])
  const priceOf = (category) => categories?.[category]?.prix ?? CATEGORIES[category].price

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

  // La place choisie, dans son état le plus récent (l'API peut l'avoir changée)
  const current = useMemo(() => {
    if (!selected) return null
    const block = blocks.find((b) => b.id === selected.block.id)
    const seat = block?.seats.find((s) => s.id === selected.seat.id)
    return seat ? { seat, block } : selected
  }, [selected, blocks])
  const cartEntry = current && cart.find((c) => c.place === current.seat.id)

  // Places au total et places libres par catégorie, pour la légende
  const stats = useMemo(() => {
    const free = {}
    let total = 0
    for (const block of blocks) {
      total += block.seats.length
      free[block.category] = (free[block.category] ?? 0) + block.seats.filter((s) => !isTaken(s)).length
    }
    return { free, total }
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
        {billetterie.matches.length > 0 && (
          <label className="match-picker">
            <span>Match</span>
            <select
              value={match?.id ?? ''}
              onChange={(e) => {
                setSelected(null)
                billetterie.chooseMatch(Number(e.target.value))
              }}
            >
              {billetterie.matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {matchName(m)} · {formatKickoff(m.coup_envoi)}
                </option>
              ))}
            </select>
          </label>
        )}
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
        {online === false && (
          <p className="offline" role="status">
            Mode démo hors ligne : l'API ne répond pas, les places vendues sont simulées.
          </p>
        )}
      </header>

      <aside className="panel legend">
        <h3>
          {match ? matchName(match) : stadium.name} · {stats.total.toLocaleString('fr-FR')} places
        </h3>
        <ul>
          {Object.entries(CATEGORIES).map(([key, category]) => (
            <li key={key}>
              <span className="dot" style={{ background: category.color }} />
              <span className="grow">{category.label}</span>
              <span>{formatPrice(priceOf(key))}</span>
              <span className="muted">
                {(categories?.[key]?.libres ?? stats.free[key] ?? 0).toLocaleString('fr-FR')} libres
              </span>
            </li>
          ))}
          <li>
            <span className="dot" style={{ background: STATUS_COLORS.reserved }} />
            <span className="grow">Déjà prise</span>
          </li>
          <li>
            <span className="dot" style={{ background: STATUS_COLORS.mine }} />
            <span className="grow">Bloquée pour vous</span>
            {cart.length > 0 && <span className="muted">{cart.length} dans le panier</span>}
          </li>
        </ul>
        {view === 'reelle' && (
          <p className="note">Vue réelle : les sièges ont les couleurs du stade. La vue billetterie montre les catégories.</p>
        )}
      </aside>

      {current ? (
        <aside className="panel seat">
          <p className="eyebrow">Vue depuis votre place</p>
          <SeatInfo info={current} price={priceOf(current.block.category)} />
          {current.seat.status === 'moi' && cartEntry && (
            <p className="status mine">
              Bloquée pour vous · encore <Countdown deadline={cartEntry.deadline} />
            </p>
          )}
          {isTaken(current.seat) && <p className="status reserved">Cette place vient d'être prise.</p>}
          <p className="muted">Glissez pour regarder autour de vous · Échap pour revenir</p>
          {online && current.seat.status === 'libre' && (
            <button type="button" onClick={() => billetterie.hold(current.seat.id)}>
              Bloquer cette place 10 min
            </button>
          )}
          {online && current.seat.status === 'moi' && (
            <button type="button" className="secondary" onClick={() => billetterie.release(current.seat.id)}>
              Libérer la place
            </button>
          )}
          <button type="button" className="secondary" onClick={() => setSelected(null)}>
            Retour au stade
          </button>
        </aside>
      ) : (
        hovered && (
          <aside className="panel seat">
            <SeatInfo info={hovered} price={priceOf(hovered.block.category)} />
            <p className={isTaken(hovered.seat) ? 'status reserved' : 'status free'}>
              {isTaken(hovered.seat)
                ? 'Déjà prise'
                : hovered.seat.status === 'moi'
                  ? 'Bloquée pour vous · cliquez pour la voir'
                  : 'Libre · cliquez pour voir depuis cette place'}
            </p>
          </aside>
        )
      )}

      {billetterie.message && (
        <p className="toast" role="alert">
          {billetterie.message}
        </p>
      )}

      {!selected && !hovered && (
        <p className="hint">Glissez pour tourner autour du stade · molette pour zoomer · survolez un siège</p>
      )}
    </div>
  )
}
