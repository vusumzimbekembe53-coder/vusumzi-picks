
import React, { Suspense, useEffect, useMemo } from 'react'
import { Canvas } from '@react-three/fiber'
import {
  OrbitControls,
  useGLTF,
  Stage,
} from '@react-three/drei'

const Model = ({
  modelPath,
  fabricColor,
  feetColor,
  enableCustomization,
}) => {
  const { scene } = useGLTF(modelPath)

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true)

    clone.traverse((child) => {
      if (child.isMesh && child.material) {
        child.material = Array.isArray(child.material)
          ? child.material.map((material) => material.clone())
          : child.material.clone()
      }
    })

    return clone
  }, [scene])

  useEffect(() => {
    if (!enableCustomization) return

    clonedScene.traverse((child) => {
      if (!child.isMesh || !child.material) return

      const objectName = child.name || ''

      const materials = Array.isArray(child.material)
        ? child.material
        : [child.material]

      materials.forEach((material) => {
        const searchableName =
          `${objectName} ${material.name || ''}`.toLowerCase()

        const isFabric =
          /fabric|cloth|upholstery|cushion|seat|sofa_body|sofa body|pillow/.test(
            searchableName
          )

        const isFeet =
          /feet|foot|legs|leg|sofa_leg|sofa leg/.test(searchableName)

        if (material.color && isFabric) {
          material.color.set(fabricColor)
          material.needsUpdate = true
        }

        if (material.color && isFeet) {
          material.color.set(feetColor)
          material.needsUpdate = true
        }
      })
    })
  }, [clonedScene, fabricColor, feetColor, enableCustomization])

  useEffect(() => {
    return () => {
      clonedScene.traverse((child) => {
        if (!child.isMesh) return

        if (child.geometry) {
          child.geometry.dispose()
        }

        if (child.material) {
          const materials = Array.isArray(child.material)
            ? child.material
            : [child.material]

          materials.forEach((material) => material.dispose())
        }
      })
    }
  }, [clonedScene])

  return <primitive object={clonedScene} />
}

const LoadingFallback = () => (
  <div className="flex h-72 w-full items-center justify-center rounded-lg bg-[#F5F3EB]">
    <p className="text-sm text-[#66715A]">
      Loading 3D model...
    </p>
  </div>
)

const ModelViewer = (props) => (
  <Canvas
    camera={{ position: [0, 2, 5], fov: 45 }}
    dpr={[1, 1.5]}
  >
    <Suspense fallback={null}>
      <Stage environment="city" intensity={0.7} adjustCamera>
        <Model {...props} />
      </Stage>

      <OrbitControls
        makeDefault
        enablePan={false}
        enableZoom
        minDistance={2}
        maxDistance={8}
        enableDamping
        dampingFactor={0.08}
      />
    </Suspense>
  </Canvas>
)

const Product3DViiewer = ({
  modelPath,
  imagePath,
  fabricColor = '#C8BBA7',
  feetColor = '#8B5E3C',
  enableCustomization = false,
}) => {
  if (!modelPath) {
    return (
      <div className="flex h-72 w-full items-center justify-center overflow-hidden rounded-lg bg-[#F5F3EB]">
        {imagePath ? (
          <img
            src={imagePath}
            alt="Furniture product"
            className="h-full w-full object-cover"
          />
        ) : (
          <p className="text-sm text-[#66715A]">
            Product image coming soon
          </p>
        )}
      </div>
    )
  }

  return (
    <div className="relative h-72 w-full overflow-hidden rounded-lg bg-[#F5F3EB]">
      <Suspense fallback={<LoadingFallback />}>
        <ModelViewer
          modelPath={modelPath}
          fabricColor={fabricColor}
          feetColor={feetColor}
          enableCustomization={enableCustomization}
        />
      </Suspense>
    </div>
  )
}

export default Product3DViiewer
