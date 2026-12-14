import { useMemo } from 'react'
import { Environment, Lightformer, Stars } from '@react-three/drei'
import * as THREE from 'three'
import { Bloom, EffectComposer, N8AO, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import { curvePoint } from './geometry.js'

// Projecteurs de nuit, accrochés au bord du toit et tournés vers la pelouse
function floodlights(stadium) {
  return Array.from({ length: 8 }, (_, k) => {
    const [x, z] = curvePoint(stadium.shape, stadium.roof.dInner, (k / 8) * Math.PI * 2 + Math.PI / 8)
    return [x, stadium.roof.yInner - 1, z]
  })
}

// Ciel en dégradé : une grande sphère vue de l'intérieur
function GradientSky({ top, bottom }) {
  const uniforms = useMemo(
    () => ({ top: { value: new THREE.Color(top) }, bottom: { value: new THREE.Color(bottom) } }),
    [top, bottom],
  )
  return (
    <mesh scale={1500}>
      <sphereGeometry args={[1, 32, 16]} />
      <shaderMaterial
        side={THREE.BackSide}
        depthWrite={false}
        uniforms={uniforms}
        vertexShader="varying vec3 vPos; void main() { vPos = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }"
        fragmentShader="uniform vec3 top; uniform vec3 bottom; varying vec3 vPos; void main() { float h = clamp(vPos.y * 1.6 + 0.05, 0.0, 1.0); gl_FragColor = vec4(mix(bottom, top, h), 1.0); }"
      />
    </mesh>
  )
}

// quality : 'haute' (ombres, occlusion ambiante) ou 'economie' (téléphones)
export function Lighting({ stadium, night, quality }) {
  const high = quality === 'haute'
  const lights = useMemo(() => floodlights(stadium), [stadium])
  return (
    <>
      {night ? (
        <>
          <color attach="background" args={['#050913']} />
          <fog attach="fog" args={['#050913', 450, 1600]} />
          <Stars radius={500} depth={80} count={4000} factor={6} fade speed={0.4} />
          <hemisphereLight args={['#5d6f9c', '#0a0c12', 0.35]} />
          <directionalLight position={[-80, 120, -60]} intensity={0.25} color="#9fb4ff" />
          {lights.map((position, i) => (
            <spotLight
              key={i}
              position={position}
              angle={0.75}
              penumbra={0.7}
              decay={0}
              intensity={0.55}
              color="#f4f7ff"
            />
          ))}
        </>
      ) : (
        <>
          <GradientSky top="#2f6fc4" bottom="#cfe2f4" />
          <fog attach="fog" args={['#cfe2f4', 450, 1600]} />
          <hemisphereLight args={['#dceaff', '#46523f', 0.55]} />
          <directionalLight
            castShadow={high}
            position={[120, 160, 90]}
            intensity={1.8}
            shadow-mapSize={[2048, 2048]}
            shadow-camera-left={-150}
            shadow-camera-right={150}
            shadow-camera-top={150}
            shadow-camera-bottom={-150}
            shadow-camera-near={10}
            shadow-camera-far={500}
            shadow-bias={-0.0004}
            shadow-normalBias={0.05}
          />
        </>
      )}

      {/* reflets sur le métal de la façade, sans fichier à télécharger */}
      <Environment resolution={128} environmentIntensity={night ? 0.25 : 0.5}>
        <Lightformer form="rect" intensity={3} position={[0, 60, 0]} rotation-x={Math.PI / 2} scale={[200, 200, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[0, 20, 200]} scale={[300, 40, 1]} />
        <Lightformer form="rect" intensity={1.5} position={[0, 20, -200]} rotation-y={Math.PI} scale={[300, 40, 1]} />
      </Environment>

      {high ? (
        <EffectComposer multisampling={4}>
          <N8AO aoRadius={3} intensity={2.2} distanceFalloff={1.5} halfRes />
          <Bloom mipmapBlur intensity={night ? 1.1 : 0.25} luminanceThreshold={night ? 0.85 : 1} luminanceSmoothing={0.2} />
          <Vignette offset={0.25} darkness={0.5} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      ) : (
        <EffectComposer multisampling={0}>
          <Bloom mipmapBlur intensity={night ? 1.1 : 0.25} luminanceThreshold={night ? 0.85 : 1} luminanceSmoothing={0.2} />
          <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        </EffectComposer>
      )}
    </>
  )
}
