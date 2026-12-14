import { useMemo } from 'react'
import * as THREE from 'three'
import { PITCH } from './data.js'
import { ring, strip } from './geometry.js'
import { makePitchTexture } from './textures.js'

// Panneaux LED du bord du terrain : un rectangle aux coins arrondis, autour des lignes.
const BOARDS = { a: 57.5, b: 39, n: 14 }
const HALF_L = PITCH.length / 2
const HALF_W = PITCH.width / 2

function Goal({ side }) {
  const depth = 2
  return (
    <group position={[side * HALF_L, 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 1.22, s * 3.66]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.44, 12]} />
          <meshStandardMaterial color="#ffffff" roughness={0.35} />
        </mesh>
      ))}
      <mesh position={[0, 2.44, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 7.44, 12]} />
        <meshStandardMaterial color="#ffffff" roughness={0.35} />
      </mesh>
      <mesh position={[side * (depth / 2), 1.22, 0]}>
        <boxGeometry args={[depth, 2.44, 7.32, 6, 8, 24]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.3} />
      </mesh>
    </group>
  )
}

function CornerFlag({ x, z, color }) {
  return (
    <group position={[x, 0, z]}>
      <mesh position-y={0.75} castShadow>
        <cylinderGeometry args={[0.025, 0.025, 1.5, 8]} />
        <meshStandardMaterial color="#f5f5f5" />
      </mesh>
      <mesh position={[0.2, 1.32, 0]}>
        <planeGeometry args={[0.4, 0.3]} />
        <meshStandardMaterial color={color} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

// Banc de touche : coque transparente et sièges, le long de la ligne de touche sud
function Dugout({ x, accent }) {
  const z = HALF_W + 3.4
  return (
    <group position={[x, 0, z]}>
      <mesh position={[0, 0.25, 0.4]} receiveShadow>
        <boxGeometry args={[9.5, 0.5, 1.6]} />
        <meshStandardMaterial color="#2a2f38" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0.75, 0.5]} castShadow>
        <boxGeometry args={[9, 0.5, 0.6]} />
        <meshStandardMaterial color={accent} roughness={0.4} />
      </mesh>
      <mesh position={[0, 0.5, 0.2]} rotation-z={Math.PI / 2}>
        <cylinderGeometry args={[1.3, 1.3, 9.8, 24, 1, true, 0, Math.PI]} />
        <meshStandardMaterial color="#cfe3f5" transparent opacity={0.35} metalness={0.2} roughness={0.05} side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

// Tunnel des joueurs, au milieu de la tribune sud
function Tunnel({ accent, standFront }) {
  const start = HALF_W + 1.5
  const length = standFront - start + 1
  return (
    <group position={[0, 0, start + length / 2]}>
      <mesh position-y={1.4} castShadow receiveShadow>
        <boxGeometry args={[4.2, 2.8, length]} />
        <meshStandardMaterial color="#20252d" roughness={0.7} />
      </mesh>
      <mesh position={[0, 2.65, 0]}>
        <boxGeometry args={[4.3, 0.25, length + 0.05]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.25} />
      </mesh>
      <mesh position={[0, 1.15, -length / 2 - 0.01]}>
        <planeGeometry args={[3.2, 2.3]} />
        <meshBasicMaterial color="#05070a" side={THREE.DoubleSide} />
      </mesh>
    </group>
  )
}

export function Pitch({ stadium, night, ledTexture }) {
  const pitch = useMemo(() => makePitchTexture(), [])
  const boards = useMemo(() => {
    // côté pelouse : l'écran ; côté tribunes : le dos noir du panneau, qui cache le texte à l'envers
    const screen = strip(ring(BOARDS, 0, 0), ring(BOARDS, 0, 0.9), 1 / 14.5)
    screen.computeVertexNormals()
    const back = strip(ring(BOARDS, 0.08, 0), ring(BOARDS, 0.08, 0.9))
    back.computeVertexNormals()
    return { screen, back }
  }, [])

  return (
    <group>
      {/* sol autour du terrain */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.05} receiveShadow>
        <planeGeometry args={[170, 130]} />
        <meshStandardMaterial color="#21392a" roughness={1} />
      </mesh>
      {/* esplanade autour du stade */}
      <mesh rotation-x={-Math.PI / 2} position-y={-0.15} receiveShadow>
        <planeGeometry args={[4000, 4000]} />
        <meshStandardMaterial color={night ? '#14171d' : '#59606b'} roughness={1} />
      </mesh>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={pitch.size} />
        <meshStandardMaterial map={pitch.texture} roughness={0.95} />
      </mesh>
      <Goal side={-1} />
      <Goal side={1} />
      {[-1, 1].map((sx) =>
        [-1, 1].map((sz) => <CornerFlag key={`${sx}${sz}`} x={sx * HALF_L} z={sz * HALF_W} color={stadium.accent} />),
      )}
      <Dugout x={-11} accent={stadium.accent} />
      <Dugout x={11} accent={stadium.accent} />
      <Tunnel accent={stadium.accent} standFront={stadium.shape.b} />
      <mesh position={[0, 0.11, 0]} castShadow>
        <sphereGeometry args={[0.11, 24, 16]} />
        <meshStandardMaterial color="#ffffff" roughness={0.4} />
      </mesh>
      <mesh geometry={boards.back}>
        <meshStandardMaterial color="#15181e" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={boards.screen}>
        <meshStandardMaterial
          color="#000000"
          emissive="#ffffff"
          emissiveMap={ledTexture}
          emissiveIntensity={night ? 2 : 1.1}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  )
}
