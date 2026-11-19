import { Canvas } from '@react-three/fiber'
import { SceneContent } from './SceneContent'
import { TerminalOverlay } from '@/components/Terminal/TerminalOverlay'
import { HUD3D } from '@/components/HUD/HUD3D'
import { useUIStore } from '@/store/useUIStore'
import { getQualitySettings } from '@/lib/performance'

export function Scene() {
  const mobileMode = useUIStore((s) => s.mobileMode)
  const { fogDistance, shadowMapSize, dpr } = getQualitySettings()

  return (
    <Canvas
      camera={{ position: [0, 1.6, 0], fov: 75 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
      shadows={!mobileMode}
      dpr={dpr}
    >
      <color attach="background" args={['#0a0a0f']} />
      <fog attach="fog" args={['#0a0a0f', 50, fogDistance]} />
      <SceneContent />
      <TerminalOverlay />
      <HUD3D />
    </Canvas>
  )
}