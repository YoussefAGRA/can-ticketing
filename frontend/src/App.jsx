import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Canvas } from '@react-three/fiber'
import { OrbitControls, PerformanceMonitor } from '@react-three/drei'
import { Stadium } from './stadium/Stadium.jsx'
import { Lighting } from './stadium/Lighting.jsx'
import { CameraRig } from './stadium/CameraRig.jsx'
import { CATEGORIES, INTRO_POSITION, isTaken } from './stadium/data.js'
import { STADIUMS } from './stadium/stadiums.js'
import { useBilletterie } from './useBilletterie.js'
import { MAX_SEATS, SeatChoice } from './components/SeatChoice.jsx'
import { SeatPanel } from './components/SeatPanel.jsx'
import { WebGLBoundary } from './components/WebGLBoundary.jsx'
import { Plan2D } from './plan/Plan2D.jsx'
import { formatKickoff, matchName } from './format.js'
import { useStoredState, useTitle } from './hooks.js'
import { findBestSeats } from './seating.js'
import { useNotices } from './session/contexts.js'
import { webglAvailable } from './webgl.js'
import './App.css'

// Téléphone ou petit écran : on démarre en mode économie, sur le plan 2D
const smallDevice = () => window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 820

// Page du stade : choix du stade et du match, stade 3D ou plan 2D, choix des places.
// Le stade et le match sont dans l'adresse (/?stade=rubis&match=1) ; les réglages d'affichage
// sont gardés le temps de l'onglet, pour les retrouver en revenant du panier.
// Le plan 2D remplace le stade 3D si WebGL manque ; il est proposé d'office sur petit écran.
export default function App() {
  const [params, setParams] = useSearchParams()
  const stadium = STADIUMS.find((s) => s.id === params.get('stade')) ?? STADIUMS[0]
  const billetterie = useBilletterie(stadium, Number(params.get('match')) || null)
  const { blocks, categories, cart, match, online } = billetterie
  const { notify } = useNotices()
  const [hovered, setHovered] = useState(null)
  const [selected, setSelected] = useState(null)
  const [proposal, setProposal] = useState(null) // meilleures places : { blockId, ids }
  const [night, setNight] = useStoredState('estadioso.nuit', true)
  const [view, setView] = useStoredState('estadioso.vue', 'reelle')
  const [quality, setQuality] = useStoredState('estadioso.qualite', () => (smallDevice() ? 'economie' : 'haute'))
  const [filter, setFilter] = useStoredState('estadioso.categorie', null)
  const [count, setCount] = useStoredState('estadioso.nombre', 2)
  const [mode, setMode] = useStoredState('estadioso.affichage', () =>
    webglAvailable() && !smallDevice() ? '3d' : '2d',
  )
  const [glFailed, setGlFailed] = useState(false)
  const [openBlockId, setOpenBlockId] = useState(null) // plan 2D : bloc dont on voit les places
  const webgl = webglAvailable() && !glFailed
  const in3d = webgl && mode === '3d'
  const autoAdjusted = useRef(false)
  useTitle(match ? matchName(match) : stadium.name)

  const onHover = useCallback((info) => setHovered(info), [])
  const onSelect = useCallback((info) => {
    setProposal(null)
    setSelected(info)
  }, [])
  const priceOf = (category) => categories?.[category]?.prix ?? CATEGORIES[category].price

  function backToOverview() {
    setSelected(null)
    setProposal(null)
  }

  function chooseStadium(id) {
    backToOverview()
    setHovered(null)
    setOpenBlockId(null)
    setParams({ stade: id }, { replace: true })
  }

  // Plan 2D ou stade 3D ; la place choisie suit d'une vue à l'autre
  function chooseMode(next) {
    if (next === '2d' && selected) setOpenBlockId(selected.block.id)
    setHovered(null)
    setMode(next)
  }

  function onWebGLError() {
    setGlFailed(true)
    notify("Le stade 3D n'a pas pu s'afficher sur cet appareil : voici le plan 2D.", { type: 'info' })
  }

  function chooseMatch(id) {
    backToOverview()
    setParams({ stade: stadium.id, match: String(id) }, { replace: true })
  }

  function chooseFilter(category) {
    setFilter(category)
    setProposal(null)
  }

  // Échap : retour à la vue d'ensemble (sur le plan 2D : d'abord la place, puis le bloc)
  const somethingPicked = Boolean(selected || proposal)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== 'Escape') return
      if (somethingPicked) {
        setSelected(null)
        setProposal(null)
      } else {
        setOpenBlockId(null)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [somethingPicked])

  // La place choisie, dans son état le plus récent (l'API peut l'avoir changée)
  const current = useMemo(() => {
    if (!selected) return null
    const block = blocks.find((b) => b.id === selected.block.id)
    const seat = block?.seats.find((s) => s.id === selected.seat.id)
    return seat ? { seat, block } : selected
  }, [selected, blocks])

  // Les places proposées, dans leur état le plus récent
  const proposed = useMemo(() => {
    const block = proposal && blocks.find((b) => b.id === proposal.blockId)
    if (!block) return null
    return { block, seats: proposal.ids.map((id) => block.seats.find((s) => s.id === id)).filter(Boolean) }
  }, [proposal, blocks])
  const highlighted = useMemo(() => proposal && { blockId: proposal.blockId, ids: new Set(proposal.ids) }, [proposal])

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

  // N places libres côte à côte, les plus centrées et à mi-hauteur ; vue depuis la première
  function showBestSeats() {
    const found = findBestSeats(stadium, blocks, { count, category: filter })
    if (!found) {
      const where = filter ? ` en ${CATEGORIES[filter].label}` : ''
      notify(
        `Aucun groupe de ${count} places libres côte à côte${where}. Essayez avec moins de places ou une autre catégorie.`,
        { type: 'info' },
      )
      return
    }
    setHovered(null)
    setProposal({ blockId: found.block.id, ids: found.seats.map((s) => s.id) })
    setSelected({ seat: found.seats[0], block: found.block })
    setOpenBlockId(found.block.id)
  }

  async function hold(ids) {
    // l'API refuserait au-delà de 6 : on prévient avant de bloquer une partie des places
    if (cart.length + ids.length > MAX_SEATS) {
      notify(
        `Vous avez déjà ${cart.length} place${cart.length > 1 ? 's' : ''} pour ce match : ${MAX_SEATS} au maximum par panier.`,
        { type: 'erreur' },
      )
      return
    }
    await billetterie.hold(ids)
  }

  const free = Object.fromEntries(
    Object.keys(CATEGORIES).map((key) => [key, categories?.[key]?.libres ?? stats.free[key] ?? 0]),
  )
  const prices = Object.fromEntries(Object.keys(CATEGORIES).map((key) => [key, priceOf(key)]))

  const title = (
    <h3>
      {match ? matchName(match) : stadium.name} · {stats.total.toLocaleString('fr-FR')} places
    </h3>
  )
  const choice = (
    <SeatChoice
      prices={prices}
      free={free}
      filter={filter}
      onFilter={chooseFilter}
      count={count}
      onCount={setCount}
      onBest={showBestSeats}
      cartCount={cart.length}
    />
  )
  const seatPanelProps = {
    current,
    proposed,
    priceOf,
    cart,
    online,
    onHold: hold,
    onRelease: billetterie.release,
    onBack: backToOverview,
  }

  return (
    <main
      id="contenu"
      tabIndex={-1}
      className={in3d ? 'app' : 'app-2d'}
      aria-label="Stade et choix des places"
    >
      {in3d && (
        <WebGLBoundary onError={onWebGLError}>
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
              highlighted={highlighted}
              category={filter}
              focus={selected?.seat.position ?? null}
              onHover={onHover}
              onSelect={onSelect}
            />
            <OrbitControls makeDefault enablePan={false} enableDamping />
            <CameraRig key={stadium.id} seat={selected?.seat.position ?? null} overview={stadium.overview} />
          </Canvas>
        </WebGLBoundary>
      )}

      <div className="topbar">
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
            <select value={match?.id ?? ''} onChange={(e) => chooseMatch(Number(e.target.value))}>
              {billetterie.matches.map((m) => (
                <option key={m.id} value={m.id}>
                  {matchName(m)} · {formatKickoff(m.coup_envoi)}
                </option>
              ))}
            </select>
          </label>
        )}
        <div className="toggles">
          <div className="segmented" role="group" aria-label="Affichage du stade">
            <button
              type="button"
              aria-pressed={in3d}
              disabled={!webgl}
              title={webgl ? undefined : "WebGL n'est pas disponible dans ce navigateur"}
              onClick={() => chooseMode('3d')}
            >
              Stade 3D
            </button>
            <button type="button" aria-pressed={!in3d} onClick={() => chooseMode('2d')}>
              Plan 2D
            </button>
          </div>
          {in3d && (
            <>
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
            </>
          )}
        </div>
        {!webgl && (
          <p className="offline" role="status">
            Stade 3D indisponible sur cet appareil (WebGL) : le plan 2D le remplace.
          </p>
        )}
        {online === false && (
          <p className="offline" role="status">
            Mode démo hors ligne : l'API ne répond pas, les places vendues sont simulées.
          </p>
        )}
      </div>

      {in3d ? (
        <>
          <aside className="panel legend" aria-label="Choix des places">
            {title}
            {choice}
            {view === 'reelle' && (
              <p className="note">Vue réelle : les sièges ont les couleurs du stade. La vue billetterie montre les catégories.</p>
            )}
          </aside>

          <SeatPanel {...seatPanelProps} hovered={hovered} in3d />

          {!selected && !hovered && (
            <p className="hint">Glissez pour tourner autour du stade · molette pour zoomer · survolez un siège</p>
          )}
        </>
      ) : (
        <div className="plan-layout">
          <section className="plan-main" aria-label="Plan 2D du stade">
            <Plan2D
              stadium={stadium}
              blocks={blocks}
              category={filter}
              selected={current}
              highlighted={highlighted}
              openBlockId={openBlockId}
              priceOf={priceOf}
              onOpenBlock={setOpenBlockId}
              onSelectSeat={onSelect}
            />
          </section>
          <aside className="panel-2d choice" aria-label="Choix des places">
            {title}
            {choice}
          </aside>
          <SeatPanel
            {...seatPanelProps}
            in3d={false}
            className="panel-2d seat seat-2d"
            onViewIn3d={webgl && current ? () => chooseMode('3d') : undefined}
          />
        </div>
      )}
    </main>
  )
}
