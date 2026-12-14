import { memo, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Pitch } from './Pitch.jsx'
import { SeatBlock } from './Seats.jsx'
import { Bowl, Facade, Masts, Roof } from './Structure.jsx'
import { makeLedTexture } from './textures.js'

export const Stadium = memo(function Stadium({ blocks, night, selectedId, onHover, onSelect }) {
  const led = useMemo(() => ({ texture: makeLedTexture() }), [])

  // les écrans LED défilent
  useFrame((_, delta) => {
    led.texture.offset.x -= delta * 0.04
  })

  return (
    <group>
      <Pitch night={night} ledTexture={led.texture} />
      <Bowl night={night} ledTexture={led.texture} />
      <Roof night={night} />
      <Facade night={night} />
      <Masts />
      {blocks.map((block) => (
        <SeatBlock key={block.id} block={block} selectedId={selectedId} onHover={onHover} onSelect={onSelect} />
      ))}
    </group>
  )
})
