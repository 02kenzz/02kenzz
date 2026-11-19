import { useState, useCallback } from 'react'
import { useMissionStore } from '@/store/useMissionStore'
import { useDeviceStore } from '@/store/useDeviceStore'
import { generateMap, type MapType } from '@/lib/procedural'

export function useProceduralMap(seed: string, mapType: MapType) {
  const [devices, setDevices] = useState<ReturnType<typeof generateMap>>([])
  const [loading, setLoading] = useState(false)
  const missionSetDevices = useMissionStore((s) => s.setDevices)
  const deviceSetDevices = useDeviceStore((s) => s.setDevices)

  const generate = useCallback(() => {
    setLoading(true)
    try {
      const generated = generateMap({ seed, mapType })
      setDevices(generated)
      missionSetDevices(generated)
      deviceSetDevices(generated)
    } finally {
      setLoading(false)
    }
  }, [seed, mapType, missionSetDevices, deviceSetDevices])

  return { devices, generate, loading }
}