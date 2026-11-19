import { useEffect } from 'react'
import { useThree } from '@react-three/fiber'
import { useDeviceStore } from '@/store/useDeviceStore'
import { useUIStore } from '@/store/useUIStore'
import * as THREE from 'three'

export function useTouchControls() {
  const enabled = true
  const { camera, gl, scene } = useThree()
  const selectDevice = useDeviceStore((s) => s.selectDevice)
  const startLerp = useDeviceStore((s) => s.startLerp)
  const mobileMode = useUIStore((s) => s.mobileMode)
  const isLerping = useDeviceStore((s) => s.isLerping)

  useEffect(() => {
    if (!mobileMode) return

    const canvas = gl.domElement
    if (!canvas) return

    const onTouchStart = (event: TouchEvent) => {
      if (isLerping) return

      const touch = event.touches[0]
      const rect = canvas.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((touch.clientX - rect.left) / rect.width) * 2 - 1,
        -((touch.clientY - rect.top) / rect.height) * 2 + 1
      )

      const raycaster = new THREE.Raycaster()
      raycaster.setFromCamera(mouse, camera)

      const deviceMeshes: THREE.Object3D[] = []
      scene.traverse((obj) => {
        if (obj.userData?.deviceId) {
          deviceMeshes.push(obj)
        }
      })

      const intersects = raycaster.intersectObjects(deviceMeshes, true)
      if (intersects.length > 0) {
        const deviceId = intersects[0].object.userData.deviceId
        const device = useDeviceStore.getState().devices.find((d) => d.id === deviceId)
        if (device) {
          selectDevice(device)
          startLerp(device)
        }
      }
    }

    canvas.addEventListener('touchstart', onTouchStart, { passive: true })
    return () => canvas.removeEventListener('touchstart', onTouchStart)
  }, [camera, scene, gl, isLerping, mobileMode, selectDevice, startLerp])

  return { enabled: true }
}