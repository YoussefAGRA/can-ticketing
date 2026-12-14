import { useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { BOWL, FACADE, ROOF, TIERS, VIP_LEVEL } from './data.js'
import { beamMatrix, curvePoint, merge, ring, strip, tierEnd, tierParts } from './geometry.js'

const box = new THREE.BoxGeometry(1, 1, 1)

// Hauteur du toit à la distance d (il monte légèrement vers la pelouse)
const roofY = (d) =>
  ROOF.yInner + ((d - ROOF.dInner) / (ROOF.dOuter - ROOF.dInner)) * (ROOF.yOuter - ROOF.yInner)

// Plusieurs poutres identiques en un seul objet
function Beams({ matrices, color, metalness = 0.6, roughness = 0.4, castShadow = false }) {
  const ref = useRef(null)
  useLayoutEffect(() => {
    matrices.forEach((m, i) => ref.current.setMatrixAt(i, m))
    ref.current.instanceMatrix.needsUpdate = true
    ref.current.computeBoundingSphere()
  }, [matrices])
  return (
    <instancedMesh ref={ref} args={[box, undefined, matrices.length]} castShadow={castShadow}>
      <meshStandardMaterial color={color} metalness={metalness} roughness={roughness} />
    </instancedMesh>
  )
}

// Les deux niveaux de gradins, le niveau VIP vitré et l'écran circulaire entre les deux.
export function Bowl({ night, ledTexture }) {
  const geometry = useMemo(() => {
    const [lower, upper] = TIERS
    const lowerEnd = tierEnd(lower)
    const upperEnd = tierEnd(upper)
    const upperTop = upperEnd.y + 1.1
    const concrete = merge([
      ...tierParts(BOWL, lower, VIP_LEVEL.floorY - lowerEnd.y),
      ...tierParts(BOWL, upper),
      // dessous du niveau 2, visible depuis le niveau 1
      strip(ring(BOWL, upper.d0, upper.baseY), ring(BOWL, upperEnd.d, upperTop - 3)),
      // mur du fond, jusqu'au toit
      strip(ring(BOWL, upperEnd.d, upperTop), ring(BOWL, upperEnd.d, roofY(upperEnd.d))),
      // plancher du niveau VIP
      strip(ring(BOWL, VIP_LEVEL.d, VIP_LEVEL.floorY), ring(BOWL, upper.d0, VIP_LEVEL.floorY)),
    ])
    const screen = strip(
      ring(BOWL, VIP_LEVEL.d + 0.05, VIP_LEVEL.screenY[0]),
      ring(BOWL, VIP_LEVEL.d + 0.05, VIP_LEVEL.screenY[1]),
      1 / 14.5,
    )
    screen.computeVertexNormals()
    const glass = strip(
      ring(BOWL, VIP_LEVEL.d + 0.35, VIP_LEVEL.glassY[0]),
      ring(BOWL, VIP_LEVEL.d + 0.35, VIP_LEVEL.glassY[1]),
    )
    glass.computeVertexNormals()
    return { concrete, screen, glass }
  }, [])

  return (
    <group>
      <mesh geometry={geometry.concrete} receiveShadow castShadow>
        <meshStandardMaterial color="#a7abb3" roughness={0.9} side={THREE.DoubleSide} />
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
          metalness={0.3}
          roughness={0.08}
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
export function Roof({ night }) {
  const material = useRef(null)
  const geometry = useMemo(() => {
    const roof = strip(ring(BOWL, ROOF.dInner, ROOF.yInner), ring(BOWL, ROOF.dOuter, ROOF.yOuter))
    roof.computeVertexNormals()
    const lights = strip(ring(BOWL, ROOF.dInner - 0.05, ROOF.yInner - 0.9), ring(BOWL, ROOF.dInner - 0.05, ROOF.yInner))
    lights.computeVertexNormals()
    const beams = []
    const count = 96
    for (let k = 0; k < count; k++) {
      const t = (k / count) * Math.PI * 2
      const [xi, zi] = curvePoint(BOWL, ROOF.dInner, t)
      const [xo, zo] = curvePoint(BOWL, ROOF.dOuter, t)
      beams.push(beamMatrix([xi, ROOF.yInner + 0.5, zi], [xo, ROOF.yOuter + 0.5, zo], 0.35, 1))
    }
    return { roof, lights, beams }
  }, [])

  useFrame(({ camera }, delta) => {
    const target = camera.position.y > ROOF.yInner + 8 ? 0.12 : 0.92
    material.current.opacity = THREE.MathUtils.damp(material.current.opacity, target, 4, delta)
  })

  return (
    <group>
      <mesh geometry={geometry.roof} castShadow>
        <meshStandardMaterial
          ref={material}
          color="#eef2f7"
          roughness={0.55}
          metalness={0.1}
          transparent
          opacity={0.2}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh geometry={geometry.lights}>
        <meshStandardMaterial
          color="#cfd6e0"
          emissive="#ffffff"
          emissiveIntensity={night ? 8 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>
      <Beams matrices={geometry.beams} color="#c9ced6" castShadow />
    </group>
  )
}

// Façade : un mur sombre et des rubans de métal qui ondulent, soulignés de lumière la nuit.
export function Facade({ night }) {
  const geometry = useMemo(() => {
    const wall = strip(ring(BOWL, FACADE.d, 0), ring(BOWL, FACADE.d, FACADE.height))
    const cap = strip(ring(BOWL, FACADE.d, FACADE.height), ring(BOWL, ROOF.dOuter, ROOF.yOuter))
    const ribbons = []
    const accents = []
    for (let i = 0; i < 11; i++) {
      const y = 2.4 + i * 2.85
      const d = (t) => FACADE.d + 1.5 + 0.9 * Math.sin(4 * t + i * 0.55)
      ribbons.push(strip(ring(BOWL, d, y - 0.6), ring(BOWL, d, y + 0.6)))
      accents.push(strip(ring(BOWL, d, y - 0.8), ring(BOWL, d, y - 0.6)))
    }
    return { wall: merge([wall, cap]), ribbons: merge(ribbons), accents: merge(accents) }
  }, [])

  return (
    <group>
      <mesh geometry={geometry.wall} receiveShadow>
        <meshStandardMaterial color="#2a2f38" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry.ribbons} castShadow>
        <meshStandardMaterial color="#d7dce3" metalness={0.85} roughness={0.28} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geometry.accents}>
        <meshStandardMaterial
          color="#1a2a3a"
          emissive="#6fd0ff"
          emissiveIntensity={night ? 3 : 0}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}

// Quatre mâts aux angles, avec des câbles qui tiennent le toit.
export function Masts() {
  const geometry = useMemo(() => {
    const masts = []
    const cables = []
    for (let k = 0; k < 4; k++) {
      const t = Math.PI / 4 + (k * Math.PI) / 2
      const [x, z] = curvePoint(BOWL, 62, t)
      const top = [x, 75, z]
      masts.push(beamMatrix([x, 0, z], top, 1.8))
      for (const dt of [-0.22, -0.1, 0, 0.1, 0.22]) {
        const [cx, cz] = curvePoint(BOWL, dt === 0 ? 18 : ROOF.dOuter - 4, t + dt)
        const d = dt === 0 ? 18 : ROOF.dOuter - 4
        cables.push(beamMatrix(top, [cx, roofY(d) + 1, cz], 0.14))
      }
    }
    return { masts, cables }
  }, [])
  return (
    <group>
      <Beams matrices={geometry.masts} color="#e6e9ee" castShadow />
      <Beams matrices={geometry.cables} color="#9aa1ab" metalness={0.8} roughness={0.3} />
    </group>
  )
}
