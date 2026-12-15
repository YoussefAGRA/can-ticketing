import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'

// Le public : un spectateur assis sur chaque place vendue.
// Torse et tête séparés, pour un maillot aux couleurs du club et des teintes de peau variées.
const torso = new THREE.BoxGeometry(0.4, 0.5, 0.26)
torso.translate(0, 0.62, 0)
const head = new THREE.IcosahedronGeometry(0.115, 1)
head.translate(0, 1.0, -0.02)
const material = new THREE.MeshStandardMaterial({ roughness: 0.8 })
const SKIN = ['#f1c7a5', '#e0b08a', '#c68d63', '#a0694a', '#6e4630']
const OTHER_SHIRTS = ['#30343c', '#6b7280', '#e5e7eb', '#8b5e3c', '#3b4d61']

// focus : position du siège choisi ; on y retire les voisins les plus proches pour dégager la vue
export function Crowd({ blocks, palette, density = 1, focus = null }) {
  const torsos = useRef(null)
  const heads = useRef(null)

  const people = useMemo(() => {
    const list = []
    let n = 0
    for (const block of blocks) {
      for (const seat of block.seats) {
        if (seat.status !== 'vendu') continue
        n++
        if (density < 1 && (n * 7919) % 100 >= density * 100) continue
        if (focus) {
          const dx = seat.position[0] - focus[0]
          const dy = seat.position[1] - focus[1]
          const dz = seat.position[2] - focus[2]
          if (dx * dx + dy * dy + dz * dz < 2.5 * 2.5) continue
        }
        list.push(seat)
      }
    }
    return list
  }, [blocks, density, focus])
  const colorBuffers = useMemo(
    () => [new Float32Array(people.length * 3), new Float32Array(people.length * 3)],
    [people],
  )

  useLayoutEffect(() => {
    // personne dans les tribunes (chargement en cours) : rien à placer
    if (!torsos.current || !heads.current) return
    const m = new THREE.Matrix4()
    const c = new THREE.Color()
    people.forEach((seat, i) => {
      // légère variation de taille et de position pour éviter l'effet « armée de clones »
      const scale = 0.92 + ((i * 37) % 17) / 100
      m.makeRotationY(seat.rotationY + (((i * 13) % 11) - 5) * 0.03)
      m.scale(new THREE.Vector3(scale, scale, scale))
      m.setPosition(seat.position[0], seat.position[1], seat.position[2])
      torsos.current.setMatrixAt(i, m)
      heads.current.setMatrixAt(i, m)
      const shirt = (i * 31) % 10 < 7 ? palette[(i * 17) % palette.length] : OTHER_SHIRTS[(i * 3) % OTHER_SHIRTS.length]
      torsos.current.setColorAt(i, c.set(shirt))
      heads.current.setColorAt(i, c.set(SKIN[(i * 7) % SKIN.length]))
    })
    for (const mesh of [torsos.current, heads.current]) {
      mesh.instanceMatrix.needsUpdate = true
      mesh.instanceColor.needsUpdate = true
      mesh.computeBoundingSphere()
    }
  }, [people, palette])

  if (!people.length) return null
  return (
    <group>
      <instancedMesh ref={torsos} args={[torso, material, people.length]} frustumCulled={false} dispose={null}>
        <instancedBufferAttribute attach="instanceColor" args={[colorBuffers[0], 3]} />
      </instancedMesh>
      <instancedMesh ref={heads} args={[head, material, people.length]} frustumCulled={false} dispose={null}>
        <instancedBufferAttribute attach="instanceColor" args={[colorBuffers[1], 3]} />
      </instancedMesh>
    </group>
  )
}
