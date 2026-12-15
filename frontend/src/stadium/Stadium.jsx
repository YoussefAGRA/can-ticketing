import { memo, useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import { Crowd } from './Crowd.jsx'
import { Pitch } from './Pitch.jsx'
import { SeatBlock } from './Seats.jsx'
import { Bowl, Facade, Masts, Roof, Scoreboards, Towers } from './Structure.jsx'
import { makeConcreteTexture, makeLedTexture } from './textures.js'

export const Stadium = memo(function Stadium({
  stadium,
  blocks,
  view,
  night,
  quality,
  selectedId,
  highlighted = null,
  category = null,
  focus,
  onHover,
  onSelect,
}) {
  const textures = useMemo(
    () => ({ led: makeLedTexture(stadium.accent, stadium.name), concrete: makeConcreteTexture() }),
    [stadium],
  )

  // les écrans LED défilent
  useFrame((_, delta) => {
    textures.led.offset.x -= delta * 0.04
  })

  return (
    <group>
      <Pitch stadium={stadium} night={night} ledTexture={textures.led} />
      <Bowl stadium={stadium} night={night} ledTexture={textures.led} concreteTexture={textures.concrete} />
      <Roof stadium={stadium} night={night} />
      <Facade stadium={stadium} night={night} />
      <Masts stadium={stadium} />
      <Towers stadium={stadium} night={night} />
      <Scoreboards stadium={stadium} night={night} />
      {blocks.map((block) => (
        <SeatBlock
          key={block.id}
          block={block}
          view={view}
          selectedId={selectedId}
          highlighted={highlighted?.blockId === block.id ? highlighted.ids : null}
          dimmed={category !== null && block.category !== category}
          onHover={onHover}
          onSelect={onSelect}
        />
      ))}
      {view === 'reelle' && (
        <Crowd blocks={blocks} palette={stadium.crowd} density={quality === 'haute' ? 1 : 0.5} focus={focus} />
      )}
    </group>
  )
})
