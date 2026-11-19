import { useDeviceStore } from '@/store/useDeviceStore'
import * as THREE from 'three'

export function useDeviceInteraction() {
  const startLerp = useDeviceStore((s) => s.startLerp)

  const onDeviceClick = (device: any) => {
    if (!device) return
    startLerp(device)
  }

  return { onDeviceClick }
}