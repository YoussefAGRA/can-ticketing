import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import gsap from 'gsap'
import * as THREE from 'three'
import { EYE_HEIGHT } from './data.js'

// Réglages de la caméra en vue d'ensemble : on tourne autour du stade.
function overviewSettings(controls) {
  controls.enableZoom = true
  controls.minDistance = 40
  controls.maxDistance = 450
  controls.maxPolarAngle = Math.PI / 2.1 // jamais sous le sol
  controls.rotateSpeed = 1
}

// Pendant un déplacement : aucune limite, sinon la caméra serait bloquée en route.
function travelSettings(controls) {
  controls.minDistance = 0
  controls.maxDistance = Infinity
}

// Réglages depuis un siège : la cible est juste devant les yeux,
// donc tourner revient à regarder autour de soi.
function seatSettings(controls) {
  controls.enableZoom = false
  controls.minDistance = 0
  controls.maxDistance = Infinity
  controls.maxPolarAngle = Math.PI
  controls.rotateSpeed = -0.35
}

// seat : position du siège [x, y, z], ou null pour la vue d'ensemble
// overview : position de la caméra en vue d'ensemble, propre à chaque stade
export function CameraRig({ seat, overview }) {
  const camera = useThree((state) => state.camera)
  const controls = useThree((state) => state.controls)
  const firstMove = useRef(true)

  useEffect(() => {
    if (!controls) return

    let position
    let target
    if (seat) {
      position = new THREE.Vector3(seat[0], seat[1] + EYE_HEIGHT, seat[2])
      const towardPitch = new THREE.Vector3(0, 0, 0).sub(position).normalize()
      target = position.clone().addScaledVector(towardPitch, 0.1)
      seatSettings(controls)
    } else {
      position = new THREE.Vector3(...overview)
      target = new THREE.Vector3(0, 0, 0)
      travelSettings(controls)
    }

    // au chargement : un long travelling d'arrivée sur le stade
    const intro = firstMove.current && !seat
    const timeline = gsap.timeline({
      defaults: intro ? { duration: 3.5, ease: 'power3.out' } : { duration: 1.6, ease: 'power2.inOut' },
      onUpdate: () => controls.update(),
      onComplete: () => {
        firstMove.current = false
        if (!seat) overviewSettings(controls)
      },
    })
    timeline.to(camera.position, { x: position.x, y: position.y, z: position.z }, 0)
    timeline.to(controls.target, { x: target.x, y: target.y, z: target.z }, 0)

    return () => timeline.kill()
  }, [seat, overview, camera, controls])

  return null
}
