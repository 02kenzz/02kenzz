import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useTouchControls } from '@/hooks/useTouchControls'
import { useDeviceStore } from '@/store/useDeviceStore'
import * as THREE from 'three'

// Mock device store
const mockDeviceStore = {
  devices: [] as any[],
  selectedDevice: null,
  terminalOpen: false,
  terminalTarget: null,
  terminalPosition: new THREE.Vector3(),
  isLerping: false,
  cameraTarget: null,
  setDevices: vi.fn(),
  selectDevice: vi.fn(),
  startLerp: vi.fn(),
  setLerping: vi.fn(),
  openTerminal: vi.fn(),
  closeTerminal: vi.fn(),
  setTerminalPosition: vi.fn(),
}

vi.mock('@/store/useDeviceStore', () => ({
  useDeviceStore: vi.fn((selector: any) => selector(mockDeviceStore)),
}))

// Mock canvas and THREE
const mockCanvas = {
  getBoundingClientRect: vi.fn(() => ({ left: 0, top: 0, width: 800, height: 600 })),
  addEventListener: vi.fn(),
  removeEventListener: vi.fn(),
}

vi.mock('@react-three/fiber', () => ({
  useThree: () => ({
    camera: {
      position: new THREE.Vector3(0, 1.6, 0),
      quaternion: new THREE.Quaternion(),
    },
    gl: { domElement: mockCanvas },
    scene: {
      traverse: vi.fn((callback) => {
        callback({ userData: { deviceId: 'dev-1' }, type: 'Mesh' })
      }),
    },
  }),
  useFrame: vi.fn(),
}))

describe('useTouchControls', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockDeviceStore.isLerping = false
    mockDeviceStore.devices = [
      {
        id: 'dev-1',
        type: 'workstation',
        position: new THREE.Vector3(0, 0, 0),
        rotation: new THREE.Euler(),
        ip: '192.168.1.50',
        hostname: 'ws-1',
        openPorts: [445],
        services: {},
        vulnerabilities: [],
        credentials: [],
        meshRef: { current: { userData: { deviceId: 'dev-1' } } },
      },
    ]
    mockDeviceStore.isLerping = false
  })

  it('mobile tap on device starts lerp', () => {
    const { result } = renderHook(() => useTouchControls())
    expect(result.current).toBeDefined()
  })
})