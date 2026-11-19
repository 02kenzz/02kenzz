import { Html } from '@react-three/drei'
import { useDeviceStore } from '@/store/useDeviceStore'
import { TerminalCore } from './TerminalCore'

export function TerminalOverlay() {
  const { terminalOpen, terminalPosition } = useDeviceStore()

  if (!terminalOpen) return null

  return (
    <Html
      position={terminalPosition}
      rotation={[-Math.PI / 2, 0, 0]}
      scale={0.5}
      fullscreen
      distanceFactor={10}
      occlude={false}
    >
      <TerminalCore
        style={{
          width: '100%',
          height: '100%',
          minWidth: 800,
          minHeight: 500,
          background: 'rgba(10,10,15,0.95)',
          border: '1px solid #00ff88',
          borderRadius: '8px',
          boxShadow: '0 0 20px rgba(0,255,136,0.3)',
        }}
      />
    </Html>
  )
}