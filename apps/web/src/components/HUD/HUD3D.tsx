import { useThree, useFrame } from '@react-three/fiber'
import { useMissionStore } from '@/store/useMissionStore'
import { usePlayerStore } from '@/store/usePlayerStore'
import { Block, Text, update as updateUI } from 'three-mesh-ui'
import { useRef, useEffect } from 'react'
import * as THREE from 'three'

// Extend types for three-mesh-ui
declare module 'three-mesh-ui' {
  interface Block {
    update(): void
  }
  interface Text {
    update(): void
  }
}

// Wrapper component for three-mesh-ui Block
function MeshUIBlock({
  children,
  ...props
}: any) {
  const blockRef = useRef<Block | null>(null)

  useEffect(() => {
    const block = new Block(props)
    blockRef.current = block
    return () => {
      block.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m: any) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
    }
  }, [])

  useFrame(() => {
    if (blockRef.current) {
      blockRef.current.update()
    }
  })

  return <primitive object={blockRef.current} {...props} />
}

// Wrapper component for three-mesh-ui Text
function MeshUIText({
  children,
  ...props
}: any) {
  const textRef = useRef<Text | null>(null)

  useEffect(() => {
    const text = new Text({ ...props, content: children })
    textRef.current = text
    return () => {
      text.traverse((obj: any) => {
        if (obj.geometry) obj.geometry.dispose()
        if (obj.material) {
          if (Array.isArray(obj.material)) {
            obj.material.forEach((m: any) => m.dispose())
          } else {
            obj.material.dispose()
          }
        }
      })
    }
  }, [children, props.fontSize, props.color, props.fontWeight])

  useFrame(() => {
    if (textRef.current) {
      textRef.current.update()
    }
  })

  return <primitive object={textRef.current} {...props} />
}

export function HUD3D() {
  const currentMission = useMissionStore((s) => s.currentMission)
  const progress = useMissionStore((s) => s.progress)
  const role = usePlayerStore((s) => s.role)
  const xp = usePlayerStore((s) => s.xp)
  const level = usePlayerStore((s) => s.level)

  if (!currentMission) return null

  const currentStep = currentMission.steps[progress?.current_step || 0]
  const xpPercent = Math.min((xp % 1000) / 10, 100)

  const roleColor = role === 'red_team' ? '#ff4444' : '#44ffff'
  const roleLabel = role === 'red_team' ? '🔴 RED TEAM' : '🔵 BLUE TEAM'

  // Call global update in frame loop
  useFrame(() => {
    updateUI()
  })

  return (
    <group
      position={[-4, 3, -2]}
      rotation={[-Math.PI / 6, 0, 0]}
      scale={0.3}
    >
      <MeshUIBlock
        width={4}
        height={3.5}
        padding={0.1}
        justifyContent="flex-start"
        alignItems="flex-start"
        backgroundOpacity={0.9}
        backgroundColor={new THREE.Color('#0a0a0f')}
        borderRadius={0.05}
        borderWidth={0.005}
        borderColor={new THREE.Color('#00ff88')}
      >
        <MeshUIBlock
          width="100%"
          justifyContent="space-between"
          alignItems="center"
          margin={0.1}
          marginBottom={0.05}
          borderBottom={0.005}
          borderColor={new THREE.Color('#00ff88')}
        >
          <MeshUIText
            fontSize={0.08}
            color="#00ff88"
            fontWeight="bold"
          >
            CYBERSEC FPS
          </MeshUIText>
          <MeshUIText
            fontSize={0.06}
            color={roleColor}
          >
            {roleLabel}
          </MeshUIText>
        </MeshUIBlock>

        <MeshUIText
          fontSize={0.07}
          color="#00ff88"
          fontWeight="bold"
          margin={0.02}
        >
          {currentMission.title}
        </MeshUIText>
        <MeshUIText
          fontSize={0.04}
          color="#888888"
          margin={0.02}
          marginTop={0.01}
        >
          {currentMission.description}
        </MeshUIText>

        <MeshUIBlock
          width="100%"
          justifyContent="space-between"
          alignItems="center"
          margin={0.02}
          marginTop={0.05}
          padding={0.03}
          backgroundOpacity={0.3}
          backgroundColor={new THREE.Color('#00ff88')}
          borderRadius={0.03}
        >
          <MeshUIText fontSize={0.05} color="#00ff88">
            XP: {xp}
          </MeshUIText>
          <MeshUIText fontSize={0.05} color="#00ff88">
            Level: {level}
          </MeshUIText>
        </MeshUIBlock>

        <MeshUIBlock width="100%" height={0.04} margin={0.02} marginTop={0.05} backgroundColor={new THREE.Color('#1a1a2e')} borderRadius={0.02} overflow="hidden">
          <MeshUIBlock
            width={`${Math.min((xp % 1000) / 10, 100)}%`}
            height="100%"
            backgroundOpacity={1}
            backgroundColor={new THREE.Color('#00ff88')}
            borderRadius={0.02}
          />
        </MeshUIBlock>

        <MeshUIText
          fontSize={0.05}
          color="#00ff88"
          fontWeight="bold"
          margin={0.02}
          marginTop={0.05}
        >
          Current Objective:
        </MeshUIText>
        <MeshUIBlock
          width={3.8}
          margin={0.02}
          padding={0.03}
          backgroundOpacity={0.3}
          backgroundColor={new THREE.Color('#000000')}
          borderRadius={0.03}
          borderLeft={0.02}
          borderLeftColor={new THREE.Color('#00ff88')}
        >
          <MeshUIText fontSize={0.045} color="#cccccc">
            {currentStep?.description || 'Mission complete!'}
          </MeshUIText>
        </MeshUIBlock>

        <MeshUIBlock
          width="100%"
          justifyContent="flex-start"
          margin={0.02}
          marginTop={0.05}
          paddingTop={0.03}
          borderTop={0.005}
          borderTopColor={new THREE.Color('#00ff88')}
        >
          <MeshUIText fontSize={0.035} color="#888888">
            Step {progress?.current_step || 0} / {currentMission.steps.length} • Flags: {progress?.submitted_flags?.length || 0}
          </MeshUIText>
        </MeshUIBlock>
      </MeshUIBlock>
    </group>
  )
}

