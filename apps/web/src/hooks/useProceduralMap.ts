import { useState, useCallback } from 'react'
import { useMissionStore } from '@/store/useMissionStore'
import { useDeviceStore } from '@/store/useDeviceStore'
import { generateMap, type MapType } from '@/lib/procedural'
import { getQualitySettings } from '@/lib/performance'

export function useProceduralMap(seed: string, mapType: MapType) {
  const [devices, setDevices] = useState<ReturnType<typeof generateMap>>([])
  const [loading, setLoading] = useState(false)
  const missionSetDevices = useMissionStore((s) => s.setDevices)
  const deviceSetDevices = useDeviceStore((s) => s.setDevices)
  const { maxDevices } = getQualitySettings()

  const generate = useCallback(() => {
    setLoading(true)
    try {
      const generated = generateMap({ seed, mapType })
      const limited = generated.slice(0, maxDevices)
      setDevices(limited)
      missionSetDevices(limited)
      deviceSetDevices(limited)
    } finally {
      setLoading(false)
    }
  }, [seed, mapType, missionSetDevices, deviceSetDevices, maxDevices])

  return { devices, generate, loading }
}