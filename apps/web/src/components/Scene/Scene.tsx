import { Canvas } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { SceneContent } from './SceneContent'
import { TerminalOverlay } from '@/components/Terminal/TerminalOverlay'
import { HUD3D } from '@/components/HUD/HUD3D'
import { useUIStore } from '@/store/useUIStore'

export function Scene() {
  const mobileMode = useUIStore((s) => s.mobileMode)

  return (
    <Canvas
      camera={{ position: [0, 1.6, 0], fov: 75 }}
      gl={{ antialias: true, alpha: true, preserveDrawingBuffer: false }}
      shadows={!mobileMode}
      dpr={mobileMode ? 1 : [1, 2]}
    >
      <color attach="background" args={['#0a0a0f']} />
      <fog attach="fog" args={['#0a0a0f', 50, 200]} />
      <SceneContent />
      <TerminalOverlay />
      <HUD3D />
    </Canvas>
  )
}