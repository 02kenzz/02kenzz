import { useEffect, useRef } from 'react'
import { useThree } from '@react-three/fiber'
import { PointerLockControls } from '@react-three/drei'
import { useDeviceStore } from '@/store/useDeviceStore'
import { useUIStore } from '@/store/useUIStore'
import { useTouchControls } from '@/hooks/useTouchControls'
import * as THREE from 'three'

export function CameraControls() {
  const { camera, gl, scene } = useThree()
  const controlsRef = useRef<any>(null)
  const isLerping = useDeviceStore((s) => s.isLerping)
  const mobileMode = useUIStore((s) => s.mobileMode)
  const selectDevice = useDeviceStore((s) => s.selectDevice)
  const startLerp = useDeviceStore((s) => s.startLerp)

  // Touch controls for mobile
  useTouchControls()

  useEffect(() => {
    const controls = controlsRef.current
    if (!controls) return

    // Disable movement, only allow look
    controls.moveForward = false
    controls.moveBackward = false
    controls.moveLeft = false
    controls.moveRight = false
    controls.canJump = false

    // Lock pointer on click (desktop only)
    if (!mobileMode) {
      const canvas = gl.domElement
      const onClick = () => {
        if (!isLerping) {
          controls.lock()
        }
      }
      canvas.addEventListener('click', onClick)
      return () => canvas.removeEventListener('click', onClick)
    }
  }, [gl, isLerping, mobileMode])

  // Handle device click for raycast (desktop only)
  useEffect(() => {
    if (mobileMode) return

    const canvas = gl.domElement
    const onPointerDown = (event: PointerEvent) => {
      if (isLerping) return

      const rect = canvas.getBoundingClientRect()
      const mouse = new THREE.Vector2(
        ((event.clientX - rect.left) / rect.width) * 2 - 1,
        -((event.clientY - rect.top) / rect.height) * 2 + 1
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

    canvas.addEventListener('pointerdown', onPointerDown)
    return () => canvas.removeEventListener('pointerdown', onPointerDown)
  }, [camera, scene, gl, isLerping, mobileMode, selectDevice, startLerp])

  return (
    <PointerLockControls
      ref={controlsRef}
      enabled={!mobileMode && !isLerping}
    />
  )
}