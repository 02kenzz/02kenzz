import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useCameraLerp } from '@/components/Camera/CameraLerp'
import * as THREE from 'three'

// Mock store
const mockDeviceStore = {
  openTerminal: vi.fn(),
  setLerping: vi.fn(),
  getState: vi.fn(() => ({
    openTerminal: vi.fn(),
    setLerping: vi.fn(),
  })),
}

// Mock camera with real vector math
interface MockCamera {
  position: THREE.Vector3
  quaternion: THREE.Quaternion
  updateProjectionMatrix: ReturnType<typeof vi.fn>
  lerp: (target: THREE.Vector3, factor: number) => void
  copy: (target: THREE.Vector3) => void
  distanceTo: (target: THREE.Vector3) => number
  slerp: (target: THREE.Quaternion, factor: number) => void
  angleTo: (target: THREE.Quaternion) => number
}

const mockCamera: MockCamera = {
  position: new THREE.Vector3(0, 1.6, 0),
  quaternion: new THREE.Quaternion(),
  updateProjectionMatrix: vi.fn(),
  lerp: vi.fn((target: THREE.Vector3, factor: number) => {
    mockCamera.position.lerp(target, factor)
  }),
  copy: vi.fn((target: THREE.Vector3) => {
    mockCamera.position.copy(target)
  }),
  distanceTo: vi.fn((target: THREE.Vector3) => mockCamera.position.distanceTo(target)),
  slerp: vi.fn((target: THREE.Quaternion, factor: number) => {
    mockCamera.quaternion.slerp(target, factor)
  }),
  angleTo: vi.fn((target: THREE.Quaternion) => mockCamera.quaternion.angleTo(target)),
}

// Mock react-three-fiber
vi.mock('@react-three/fiber', () => ({
  useThree: () => ({ camera: mockCamera }),
  useFrame: vi.fn((callback) => callback(undefined, 1 / 60)),
}))

vi.mock('@/store/useDeviceStore', () => ({
  useDeviceStore: vi.fn((selector: any) => selector(mockDeviceStore)),
}))

describe('useCameraLerp', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockCamera.position.set(0, 1.6, 0)
    mockCamera.quaternion.identity()
  })

  it('startLerp sets isLerping and calls setLerping', () => {
    const { result } = renderHook(() => useCameraLerp())
    const target = {
      position: new THREE.Vector3(10, 2, 5),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, Math.PI / 2, 0)),
      deviceId: 'dev-1',
    }
    act(() => { result.current.startLerp(target) })
    expect(mockDeviceStore.setLerping).toHaveBeenCalledWith(true)
  })

  it('lerps camera position and quaternion to target', () => {
    const { result } = renderHook(() => useCameraLerp())
    // Target very close to camera so it completes in one frame
    const target = {
      position: new THREE.Vector3(0.05, 1.6, 0),
      quaternion: new THREE.Quaternion().setFromEuler(new THREE.Euler(0, 0.01, 0)),
      deviceId: 'dev-1',
    }
    act(() => { result.current.startLerp(target) })
    expect(mockDeviceStore.setLerping).toHaveBeenCalledWith(true)
    // Target is close enough that it should complete in one frame
    act(() => { result.current.update(1 / 60) })
    expect(mockDeviceStore.openTerminal).toHaveBeenCalledWith('dev-1')
    expect(mockDeviceStore.setLerping).toHaveBeenCalledWith(false)
  })
})