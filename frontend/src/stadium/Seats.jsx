import { memo, useEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import { CATEGORIES, isTaken, STATUS_COLORS } from './data.js'

// Un siège = une assise + un dossier, fusionnés en une seule géométrie.
// Il regarde vers -z ; le dossier est derrière, vers +z.
const seatGeometry = (() => {
  const pan = new THREE.BoxGeometry(0.44, 0.07, 0.4)
  pan.translate(0, 0.3, -0.04)
  const back = new THREE.BoxGeometry(0.44, 0.4, 0.05)
  back.translate(0, 0.52, 0.17)
  return mergeGeometries([pan, back])
})()
const seatMaterial = new THREE.MeshStandardMaterial({ roughness: 0.38 })
const DIMMED = 0.22 // luminosité des sièges des catégories écartées par le filtre

// Un bloc de sièges = un seul objet 3D, avec une couleur par siège.
// view : 'reelle' (couleurs du stade) ou 'billetterie' (catégories et places prises)
// dimmed : le bloc n'est pas de la catégorie filtrée, ses sièges sont assombris
// highlighted : places proposées (meilleures places libres), de la couleur de la place choisie
export const SeatBlock = memo(function SeatBlock({ block, view, selectedId, highlighted, dimmed, onHover, onSelect }) {
  const mesh = useRef(null)
  const hovered = useRef(-1)
  const colors = useMemo(() => new Float32Array(block.seats.length * 3), [block])
  const color = useMemo(() => new THREE.Color(), [])

  function paint(i) {
    const seat = block.seats[i]
    const picked = seat.id === selectedId || highlighted?.has(seat.id)
    let hex = seat.realColor
    if (view === 'billetterie') hex = isTaken(seat) ? STATUS_COLORS.reserved : CATEGORIES[block.category].color
    if (seat.status === 'moi') hex = STATUS_COLORS.mine
    if (picked) hex = STATUS_COLORS.selected
    else if (i === hovered.current) hex = STATUS_COLORS.hover
    color.set(hex)
    // filtre par catégorie : les autres s'effacent, sauf vos places, la place choisie et le siège survolé
    if (dimmed && !picked && i !== hovered.current && seat.status !== 'moi') color.multiplyScalar(DIMMED)
    mesh.current.setColorAt(i, color)
  }

  // Position et orientation de chaque siège, une seule fois
  useEffect(() => {
    const m = new THREE.Matrix4()
    block.seats.forEach((seat, i) => {
      m.makeRotationY(seat.rotationY)
      m.setPosition(seat.position[0], seat.position[1], seat.position[2])
      mesh.current.setMatrixAt(i, m)
    })
    mesh.current.instanceMatrix.needsUpdate = true
    mesh.current.computeBoundingSphere()
  }, [block])

  // Couleurs : recalculées quand la vue ou le siège sélectionné change
  useEffect(() => {
    block.seats.forEach((_, i) => paint(i))
    mesh.current.instanceColor.needsUpdate = true
  })

  function setHovered(i) {
    const previous = hovered.current
    hovered.current = i
    if (previous >= 0) paint(previous)
    if (i >= 0) paint(i)
    mesh.current.instanceColor.needsUpdate = true
  }

  return (
    <instancedMesh
      ref={mesh}
      args={[seatGeometry, seatMaterial, block.seats.length]}
      receiveShadow
      dispose={null}
      onPointerMove={(e) => {
        e.stopPropagation()
        if (e.instanceId === hovered.current) return
        setHovered(e.instanceId)
        const seat = block.seats[e.instanceId]
        document.body.style.cursor = isTaken(seat) ? 'not-allowed' : 'pointer'
        onHover({ seat, block })
      }}
      onPointerOut={() => {
        setHovered(-1)
        document.body.style.cursor = 'auto'
        onHover(null)
      }}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 4) return // c'était un glisser pour tourner, pas un clic
        const seat = block.seats[e.instanceId]
        if (isTaken(seat)) return
        onSelect({ seat, block })
      }}
    >
      <instancedBufferAttribute attach="instanceColor" args={[colors, 3]} />
    </instancedMesh>
  )
})
