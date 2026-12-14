import { useMemo } from 'react'
import * as THREE from 'three'
import { PITCH } from './data.js'
import { ring, strip } from './geometry.js'
import { makePitchTexture } from './textures.js'

// Panneaux LED du bord du terrain : un rectangle aux coins arrondis, autour des lignes.
const BOARDS = { a: 57.5, b: 39, n: 14 }

function Goal({ side }) {
  const x = side * (PITCH.length / 2)
  const depth = 2
  const white = <meshStandardMaterial color="#ffffff" roughness={0.4} />
  return (
    <group position={[x, 0, 0]}>
      {[-1, 1].map((s) => (
        <mesh key={s} position={[0, 1.22, s * 3.66]} castShadow>
          <cylinderGeometry args={[0.06, 0.06, 2.44, 12]} />
          {white}
        </mesh>
      ))}
      <mesh position={[0, 2.44, 0]} rotation-x={Math.PI / 2} castShadow>
        <cylinderGeometry args={[0.06, 0.06, 7.44, 12]} />
        {white}
      </mesh>
      <mesh position={[side * (depth / 2), 1.22, 0]}>
        <boxGeometry args={[depth, 2.44, 7.32]} />
        <meshBasicMaterial color="#ffffff" wireframe transparent opacity={0.25} />
      </mesh>
    </group>
  )
}

export function Pitch({ night, ledTexture }) {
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
        <planeGeometry args={[160, 120]} />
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
