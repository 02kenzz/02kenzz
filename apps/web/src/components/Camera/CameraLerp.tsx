import { useFrame, useThree } from '@react-three/fiber'
import { useDeviceStore } from '@/store/useDeviceStore'
import { useState, useRef } from 'react'
import * as THREE from 'three'

interface CameraLerpState {
  isLerping: boolean
  startLerp: (target: { position: THREE.Vector3; quaternion: THREE.Quaternion; deviceId: string }) => void
  update: (delta: number) => void
}

const LERP_FACTOR = 0.08
const POSITION_THRESHOLD = 0.1
const QUATERNION_THRESHOLD = 0.01

export function useCameraLerp(): CameraLerpState {
  const { camera } = useThree()
  const setLerping = useDeviceStore((s) => s.setLerping)
  const openTerminal = useDeviceStore((s) => s.openTerminal)
  const [isLerping, setIsLerping] = useState(false)

  const targetPosition = useRef<THREE.Vector3 | null>(null)
  const targetQuaternion = useRef<THREE.Quaternion | null>(null)
  const targetDeviceId = useRef<string | null>(null)

  const startLerp = (target: { position: THREE.Vector3; quaternion: THREE.Quaternion; deviceId: string }) => {
    targetPosition.current = target.position.clone()
    targetQuaternion.current = target.quaternion.clone()
    targetDeviceId.current = target.deviceId
    setIsLerping(true)
    setLerping(true)
  }

  const update = (delta: number) => {
    if (!isLerping || !targetPosition.current || !targetQuaternion.current) return

    camera.position.lerp(targetPosition.current, LERP_FACTOR)
    camera.quaternion.slerp(targetQuaternion.current, LERP_FACTOR)

    const positionDistance = camera.position.distanceTo(targetPosition.current)
    const quaternionAngle = camera.quaternion.angleTo(targetQuaternion.current)

    if (positionDistance < POSITION_THRESHOLD && quaternionAngle < QUATERNION_THRESHOLD) {
      camera.position.copy(targetPosition.current)
      camera.quaternion.copy(targetQuaternion.current)
      setIsLerping(false)
      setLerping(false)
      if (targetDeviceId.current) {
        openTerminal(targetDeviceId.current)
      }
      targetPosition.current = null
      targetQuaternion.current = null
      targetDeviceId.current = null
    }
  }

  useFrame((_, delta) => {
    update(delta)
  })

  return { isLerping, startLerp, update }
}