import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useDeviceInteraction } from '@/hooks/useDeviceInteraction'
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

describe('useDeviceInteraction', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    mockDeviceStore.isLerping = false
    mockDeviceStore.cameraTarget = null
    mockDeviceStore.selectedDevice = null
  })

  it('desktop click on device starts lerp', () => {
    const { result } = renderHook(() => useDeviceInteraction())
    const device = {
      id: 'dev-1',
      type: 'workstation' as const,
      position: new THREE.Vector3(0, 0, 0),
      rotation: new THREE.Euler(),
      ip: '192.168.1.50',
      hostname: 'ws-1',
      openPorts: [445],
      services: {},
      vulnerabilities: [],
      credentials: []
    }
    act(() => { result.current.onDeviceClick(device) })
    expect(mockDeviceStore.startLerp).toHaveBeenCalledWith(device)
  })
})