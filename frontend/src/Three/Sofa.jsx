import React from 'react'
import { useGLTF, Float } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import { useRef } from 'react'

const Sofa = () => {
 const { scene } = useGLTF('/sofas.glb')
  const sofaRef = useRef()

  useFrame((state, delta) => {
    if (sofaRef.current) {
      sofaRef.current.rotation.y += delta * 0.25
    }
  })

  return (
    <Float
      speed={1.5}
      rotationIntensity={0.1}
      floatIntensity={0.25}
      floatingRange={[-0.15, 0.15]}
    >
      <primitive
        ref={sofaRef}
        object={scene}
        scale={1}
        position={[0, -1, 0]}
      />
    </Float>
  )
}

export default Sofa
