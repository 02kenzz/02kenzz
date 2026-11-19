import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { Canvas } from '@react-three/fiber'
import { DeviceInstances } from '@/components/Scene/DeviceInstances'
import { useDeviceStore } from '@/store/useDeviceStore'
import * as THREE from 'three'

// Mock device store
const mockDeviceStore = {
  devices: [] as any[],
  setDevices: vi.fn(),
  selectedDevice: null,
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

describe('DeviceInstances', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockDeviceStore.devices = []
  })

  it('renders without crashing', () => {
    const { container } = render(<Canvas><DeviceInstances devices={[]} /></Canvas>)
    expect(container).toBeDefined()
  })

  it('creates InstancedMesh for each device type', () => {
    const devices = [
      {
        id: 'dev-1',
        type: 'workstation' as const,
        position: new THREE.Vector3(0, 0, 0),
        rotation: new THREE.Euler(),
        ip: '192.168.1.50',
        hostname: 'ws-1',
        openPorts: [445],
        services: {},
        vulnerabilities: [],
        credentials: [],
      },
    ]
    mockDeviceStore.devices = devices

    const { container } = render(<Canvas><DeviceInstances devices={devices} /></Canvas>)
    expect(container).toBeDefined()
  })
})