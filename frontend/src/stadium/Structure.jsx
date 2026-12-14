import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { beamMatrix, curvePoint, merge, ring, strip, tierEnd, tierParts } from './geometry.js'
import { makeScoreboard } from './textures.js'

const box = new THREE.BoxGeometry(1, 1, 1)

// Hauteur du toit à la distance d (il monte légèrement vers la pelouse)
const roofYAt = (roof, d) =>
  roof.yInner + ((d - roof.dInner) / (roof.dOuter - roof.dInner)) * (roof.yOuter - roof.yInner)

// Normale vers l'extérieur du bol au paramètre t (pour orienter ce qui fait face au dehors)
function outward(shape, d, t) {
  const [x0, z0] = curvePoint(shape, d, t - 0.001)
  const [x1, z1] = curvePoint(shape, d, t + 0.001)
  const length = Math.hypot(x1 - x0, z1 - z0)
  return [(z1 - z0) / length, -(x1 - x0) / length]
}

// Plusieurs boîtes identiques en un seul objet, avec une couleur par boîte si besoin
function Boxes({ matrices, colors, color = '#ffffff', metalness = 0.5, roughness = 0.45, castShadow = false }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    const c = new THREE.Color()
    matrices.forEach((m, i) => {
      ref.current.setMatrixAt(i, m)
      if (colors) ref.current.setColorAt(i, c.set(colors[i]))
    })
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [matrices, colors])
  return (
    <instancedMesh ref={ref} args={[box, undefined, matrices.length]} castShadow={castShadow} receiveShadow dispose={null}>
      <meshStandardMaterial color={colors ? '#ffffff' : color} metalness={metalness} roughness={roughness} />
    </instancedMesh>
  )
}

// Boîte posée au paramètre t du contour, tournée vers l'extérieur
function radialBox(shape, d, t, y, width, height, depth) {
  const [x, z] = curvePoint(shape, d, t)
  const [nx, nz] = outward(shape, d, t)
  return new THREE.Matrix4().compose(
    new THREE.Vector3(x, y, z),
    new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), Math.atan2(nx, nz)),
    new THREE.Vector3(width, height, depth),
  )
}

// Les deux niveaux de gradins, le niveau VIP vitré et l'écran circulaire entre les deux.
export function Bowl({ stadium, night, ledTexture, concreteTexture }) {
  const { shape, tiers, vip, roof } = stadium
  const geometry = useMemo(() => {
    const [lower, upper] = tiers
    const lowerEnd = tierEnd(lower)
    const upperEnd = tierEnd(upper)
    const upperTop = upperEnd.y + 1.1
    const concrete = merge([
      ...tierParts(shape, lower, vip.floorY - lowerEnd.y),
      ...tierParts(shape, upper),
      // dessous du niveau 2, visible depuis le niveau 1
      strip(ring(shape, upper.d0, upper.baseY), ring(shape, upperEnd.d, upperTop - 3), 0.25),
      // mur du fond, jusqu'au toit
      strip(ring(shape, upperEnd.d, upperTop), ring(shape, upperEnd.d, roofYAt(roof, upperEnd.d)), 0.25),
      // plancher du niveau VIP
      strip(ring(shape, vip.d, vip.floorY), ring(shape, upper.d0, vip.floorY), 0.25),
    ])
    const screen = strip(ring(shape, vip.d + 0.05, vip.screenY[0]), ring(shape, vip.d + 0.05, vip.screenY[1]), 1 / 14.5)
    screen.computeVertexNormals()
    const glass = strip(ring(shape, vip.d + 0.35, vip.glassY[0]), ring(shape, vip.d + 0.35, vip.glassY[1]))
    glass.computeVertexNormals()
    return { concrete, screen, glass }
  }, [shape, tiers, vip, roof])

  return (
    <group>
      <mesh geometry={geometry.concrete} receiveShadow castShadow>
        <meshStandardMaterial map={concreteTexture} color="#d8dade" roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry.screen}>
        <meshStandardMaterial
          color="#000000"
          emissive="#ffffff"
          emissiveMap={ledTexture}
          emissiveIntensity={night ? 2.2 : 1.1}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry.glass}>
        <meshStandardMaterial
          color="#8fb3d6"
          metalness={0.4}
          roughness={0.06}
          transparent
          opacity={0.6}
          emissive="#ffcf8a"
          emissiveIntensity={night ? 0.9 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

// Toit translucide avec ses poutres et la rampe de projecteurs du bord intérieur.
// Il devient transparent quand la caméra passe au-dessus, pour qu'on voie les sièges.
export function Roof({ stadium, night }) {
  const { shape, roof } = stadium
  const material = useRef(null)
  const geometry = useMemo(() => {
    const surface = strip(ring(shape, roof.dInner, roof.yInner), ring(shape, roof.dOuter, roof.yOuter))
    surface.computeVertexNormals()
    const lights = strip(ring(shape, roof.dInner - 0.05, roof.yInner - 0.9), ring(shape, roof.dInner - 0.05, roof.yInner))
    lights.computeVertexNormals()
    const beams = []
    for (let k = 0; k < roof.beams; k++) {
      const t = (k / roof.beams) * Math.PI * 2
      const [xi, zi] = curvePoint(shape, roof.dInner, t)
      const [xo, zo] = curvePoint(shape, roof.dOuter, t)
      beams.push(beamMatrix([xi, roof.yInner + 0.5, zi], [xo, roof.yOuter + 0.5, zo], 0.3, 0.9))
    }
    return { surface, lights, beams }
  }, [shape, roof])

  useFrame(({ camera }, delta) => {
    const target = camera.position.y > roof.yInner + 8 ? 0.12 : 0.92
    material.current.opacity = THREE.MathUtils.damp(material.current.opacity, target, 4, delta)
  })

  return (
    <group>
      <mesh geometry={geometry.surface} castShadow>
        <meshStandardMaterial
          ref={material}
          color={roof.color}
          roughness={0.5}
          metalness={0.15}
          transparent
          opacity={0.12}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry.lights}>
        <meshStandardMaterial color="#cfd6e0" emissive="#ffffff" emissiveIntensity={night ? 8 : 0} side={THREE.DoubleSide} />
      </mesh>
      <Boxes matrices={geometry.beams} color="#c9ced6" metalness={0.7} roughness={0.35} castShadow />
    </group>
  )
}

// Façades : verre et ailettes (bol épuré), panneaux et tours (toit sur mâts), rubans de métal (rubans).
export function Facade({ stadium, night }) {
  const { shape, facade, roof, accent } = stadium
  const geometry = useMemo(() => {
    const parts = {}
    const wall = strip(ring(shape, facade.d, 0), ring(shape, facade.d, facade.height))
    const cap = strip(ring(shape, facade.d, facade.height), ring(shape, roof.dOuter, roof.yOuter))
    parts.wall = merge([wall, cap])

    if (facade.type === 'glass') {
      parts.fins = []
      const count = 150
      for (let k = 0; k < count; k++) {
        const t = (k / count) * Math.PI * 2
        parts.fins.push(radialBox(shape, facade.d + 0.7, t, facade.height / 2, 0.35, facade.height, 1.4))
      }
      parts.bands = merge([
        strip(ring(shape, facade.d + 1.45, facade.height - 1.4), ring(shape, facade.d + 1.45, facade.height)),
        strip(ring(shape, facade.d + 1.45, 0), ring(shape, facade.d + 1.45, 3)),
      ])
      // fine ligne lumineuse sous le bandeau du haut
      parts.accents = strip(ring(shape, facade.d + 1.5, facade.height - 1.6), ring(shape, facade.d + 1.5, facade.height - 1.4))
      parts.accents.computeVertexNormals()
    }

    if (facade.type === 'panels') {
      parts.panels = []
      parts.panelColors = []
      const count = 170
      const tones = ['#e9edf2', '#c9d3de', '#2b5d8e', '#e9edf2', '#9fb3c8']
      for (let k = 0; k < count; k++) {
        const t = (k / count) * Math.PI * 2
        parts.panels.push(radialBox(shape, facade.d + 0.4, t, facade.height / 2, 1.5, facade.height, 0.5))
        parts.panelColors.push(tones[(k * 7 + Math.floor(k / 3)) % tones.length])
      }
    }

    if (facade.type === 'ribbons') {
      const ribbons = []
      const accents = []
      const lines = Math.floor(facade.height / 2.85)
      for (let i = 0; i < lines; i++) {
        const y = 2.4 + i * 2.85
        const d = (t) => facade.d + 1.5 + 0.9 * Math.sin(4 * t + i * 0.55)
        ribbons.push(strip(ring(shape, d, y - 0.6), ring(shape, d, y + 0.6)))
        accents.push(strip(ring(shape, d, y - 0.8), ring(shape, d, y - 0.6)))
      }
      parts.ribbons = merge(ribbons)
      parts.accents = merge(accents)
    }
    return parts
  }, [shape, facade, roof])

  return (
    <group>
      {facade.type === 'glass' ? (
        <mesh geometry={geometry.wall}>
          <meshStandardMaterial
            color="#26333f"
            metalness={0.85}
            roughness={0.12}
            emissive="#9fc6ff"
            emissiveIntensity={night ? 0.05 : 0}
            side={THREE.DoubleSide}
          />
        </mesh>
      ) : (
        <mesh geometry={geometry.wall} receiveShadow>
          <meshStandardMaterial color="#262b34" roughness={0.8} side={THREE.DoubleSide} />
        </mesh>
      )}
      {geometry.fins && <Boxes matrices={geometry.fins} color="#f2f4f7" metalness={0.2} roughness={0.5} castShadow />}
      {geometry.bands && (
        <mesh geometry={geometry.bands}>
          <meshStandardMaterial color="#f2f4f7" roughness={0.5} side={THREE.DoubleSide} />
        </mesh>
      )}
      {geometry.panels && (
        <Boxes matrices={geometry.panels} colors={geometry.panelColors} metalness={0.3} roughness={0.5} castShadow />
      )}
      {geometry.ribbons && (
        <mesh geometry={geometry.ribbons} castShadow>
          <meshStandardMaterial color="#e3e7ec" metalness={0.55} roughness={0.32} side={THREE.DoubleSide} />
        </mesh>
      )}
      {geometry.accents && (
        <mesh geometry={geometry.accents}>
          <meshStandardMaterial color="#1a2a3a" emissive={accent} emissiveIntensity={night ? 3 : 0} side={THREE.DoubleSide} />
        </mesh>
      )}
    </group>
  )
}

// Mâts autour du stade, avec des câbles qui tiennent le toit.
export function Masts({ stadium }) {
  const { shape, roof, masts } = stadium
  const geometry = useMemo(() => {
    const poles = []
    const cables = []
    for (let k = 0; k < masts; k++) {
      const t = ((k + 0.5) / masts) * Math.PI * 2
      const [x, z] = curvePoint(shape, roof.dOuter + 20, t)
      const top = [x, roof.yOuter + 38, z]
      poles.push(beamMatrix([x, 0, z], top, 1.6))
      for (const dt of [-0.12, -0.05, 0, 0.05, 0.12]) {
        const d = dt === 0 ? roof.dInner + 10 : roof.dOuter - 3
        const [cx, cz] = curvePoint(shape, d, t + dt)
        cables.push(beamMatrix(top, [cx, roofYAt(roof, d) + 1, cz], 0.12))
      }
    }
    return { poles, cables }
  }, [shape, roof, masts])
  if (!masts) return null
  return (
    <group>
      <Boxes matrices={geometry.poles} color="#eef1f5" metalness={0.4} roughness={0.4} castShadow />
      <Boxes matrices={geometry.cables} color="#9aa1ab" metalness={0.8} roughness={0.3} />
    </group>
  )
}

// Tours d'accès aux angles, avec une rampe en spirale
export function Towers({ stadium, night }) {
  const { shape, facade, towers, accent } = stadium
  const items = useMemo(() => {
    const list = []
    for (let k = 0; k < towers; k++) {
      const t = Math.PI / 4 + (k * Math.PI) / 2
      const [x, z] = curvePoint(shape, facade.d + 9, t)
      const points = []
      for (let i = 0; i <= 240; i++) {
        const angle = (i / 240) * Math.PI * 2 * 5
        points.push(new THREE.Vector3(x + Math.cos(angle) * 7, (i / 240) * (facade.height - 2), z + Math.sin(angle) * 7))
      }
      const ramp = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 600, 0.45, 6)
      list.push({ position: [x, facade.height / 2, z], ramp })
    }
    return list
  }, [shape, facade, towers])
  if (!towers) return null
  return (
    <group>
      {items.map((tower, i) => (
        <group key={i}>
          <mesh position={tower.position} castShadow receiveShadow>
            <cylinderGeometry args={[6, 6, facade.height, 32]} />
            <meshStandardMaterial color="#2f3640" roughness={0.7} />
          </mesh>
          <mesh geometry={tower.ramp} castShadow>
            <meshStandardMaterial color="#e9edf2" emissive={accent} emissiveIntensity={night ? 1.2 : 0} roughness={0.4} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

// Deux écrans géants suspendus sous le toit, derrière les buts, avec le chrono du match.
export function Scoreboards({ stadium, night }) {
  const { shape, roof } = stadium
  const board = useMemo(() => makeScoreboard(stadium), [stadium])
  const clock = useRef({ elapsed: 0, shown: 0 })

  useFrame((_, delta) => {
    clock.current.elapsed += delta
    const seconds = Math.floor(clock.current.elapsed)
    if (seconds !== clock.current.shown) {
      clock.current.shown = seconds
      board.draw(seconds)
    }
  })

  const d = roof.dInner + 4
  const y = roofYAt(roof, d) - 7.5
  return (
    <group>
      {[1, -1].map((side) => {
        const x = side * (shape.a + d)
        return (
          <group key={side} position={[x, y, 0]} rotation-y={-side * (Math.PI / 2)}>
            <mesh position-z={-0.3}>
              <boxGeometry args={[19, 11, 0.5]} />
              <meshStandardMaterial color="#111318" roughness={0.6} />
            </mesh>
            <mesh>
              <planeGeometry args={[18, 10.1]} />
              <meshStandardMaterial color="#000000" emissive="#ffffff" emissiveMap={board.texture} emissiveIntensity={night ? 1.6 : 1.1} />
            </mesh>
            {[-7, 7].map((cx) => (
              <mesh key={cx} position={[cx, 5.5 + (roofYAt(roof, d) - y - 5.5) / 2, -0.3]}>
                <boxGeometry args={[0.15, roofYAt(roof, d) - y - 5.5, 0.15]} />
                <meshStandardMaterial color="#9aa1ab" metalness={0.8} roughness={0.3} />
              </mesh>
            ))}
          </group>
        )
      })}
    </group>
  )
}
