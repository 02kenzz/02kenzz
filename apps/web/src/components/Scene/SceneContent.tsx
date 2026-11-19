import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { useProceduralMap } from '@/hooks/useProceduralMap'
import { useMissionStore } from '@/store/useMissionStore'
import { useDeviceStore } from '@/store/useDeviceStore'
import { DeviceInstances } from './DeviceInstances'
import { CameraControls } from '@/components/Camera/CameraControls'
import { useCameraLerp } from '@/components/Camera/CameraLerp'

export function SceneContent() {
  const { camera } = useThree()
  const currentMission = useMissionStore((s) => s.currentMission)
  const seed = useMissionStore((s) => s.seed)
  const setDevices = useDeviceStore((s) => s.setDevices)
  const { devices, generate, loading } = useProceduralMap(seed, currentMission?.map_type as any || 'corporate')

  // Generate map when mission changes
  useEffect(() => {
    if (currentMission && seed) {
      generate()
    }
  }, [currentMission, seed, generate])

  // Sync devices to store
  useEffect(() => {
    if (devices.length > 0) {
      setDevices(devices)
    }
  }, [devices, setDevices])

  if (loading || !currentMission) {
    return null
  }

  // Initialize camera lerp system
  useCameraLerp()

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight position={[50, 100, 50]} intensity={1} castShadow />
      <DeviceInstances devices={devices} />
      <CameraControls />
    </>
  )
}