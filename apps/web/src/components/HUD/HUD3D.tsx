import { useThree } from '@react-three/fiber'
import { useMissionStore } from '@/store/useMissionStore'
import { usePlayerStore } from '@/store/usePlayerStore'
import { useSkillStore } from '@/store/useSkillStore'
import { Html } from '@react-three/drei'

export function HUD3D() {
  const { camera } = useThree()
  const currentMission = useMissionStore((s) => s.currentMission)
  const progress = useMissionStore((s) => s.progress)
  const role = usePlayerStore((s) => s.role)
  const xp = usePlayerStore((s) => s.xp)
  const level = usePlayerStore((s) => s.level)

  if (!currentMission) return null

  const currentStep = currentMission.steps[progress?.current_step || 0]

  return (
    <Html
      position={[-4, 3, -2]}
      rotation={[-Math.PI / 6, 0, 0]}
      scale={0.3}
      fullscreen
      distanceFactor={5}
      occlude={false}
      transform
    >
      <div
        style={{
          minWidth: 400,
          padding: '1rem',
          background: 'rgba(10,10,15,0.9)',
          border: '1px solid #00ff88',
          borderRadius: '8px',
          color: '#00ff88',
          fontFamily: 'monospace',
          fontSize: '14px',
          boxShadow: '0 0 20px rgba(0,255,136,0.2)',
        }}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', borderBottom: '1px solid #00ff88', paddingBottom: '0.5rem' }}>
          <span style={{ fontWeight: 'bold', fontSize: '16px' }}>CYBERSEC FPS</span>
          <span style={{ color: role === 'red_team' ? '#ff4444' : '#44ffff' }}>
            {role === 'red_team' ? '🔴 RED TEAM' : '🔵 BLUE TEAM'}
          </span>
        </div>

        <div style={{ marginBottom: '1rem' }}>
          <div style={{ fontWeight: 'bold' }}>{currentMission.title}</div>
          <div style={{ fontSize: '12px', color: '#888', marginTop: '0.25rem' }}>{currentMission.description}</div>
        </div>

        <div style={{ marginBottom: '1rem', padding: '0.5rem', background: 'rgba(0,255,136,0.1)', borderRadius: '4px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span>XP: {xp}</span>
            <span>Level: {level}</span>
          </div>
          <div style={{ marginTop: '0.5rem', height: '4px', background: '#1a1a2e', borderRadius: '2px', overflow: 'hidden' }}>
            <div
              style={{
                width: `${Math.min((xp % 1000) / 10, 100)}%`,
                height: '100%',
                background: 'linear-gradient(90deg, #00ff88, #00cc6a)',
                transition: 'width 0.3s ease',
              }}
            />
          </div>
        </div>

        <div>
          <div style={{ fontWeight: 'bold', marginBottom: '0.5rem' }}>Current Objective:</div>
          <div style={{ padding: '0.5rem', background: 'rgba(0,0,0,0.3)', borderRadius: '4px', borderLeft: '3px solid #00ff88' }}>
            {currentStep?.description || 'Mission complete!'}
          </div>
        </div>

        {progress && progress.current_step > 0 && (
          <div style={{ marginTop: '1rem', paddingTop: '0.5rem', borderTop: '1px solid #00ff88' }}>
            <div style={{ fontSize: '12px', color: '#888' }}>
              Step {progress.current_step} / {currentMission.steps.length} • Flags: {progress.submitted_flags.length}
            </div>
          </div>
        )}
      </div>
    </Html>
  )
}