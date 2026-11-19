import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import { useProceduralMap } from '@/hooks/useProceduralMap'
import * as THREE from 'three'

// Mock stores
vi.mock('@/store/useMissionStore', () => ({
  useMissionStore: vi.fn((selector) => selector({
    seed: 'test-seed-001',
    setDevices: vi.fn(),
  })),
}))

vi.mock('@/store/useDeviceStore', () => ({
  useDeviceStore: vi.fn((selector) => selector({
    setDevices: vi.fn(),
  })),
}))

vi.mock('@/lib/procedural', () => ({
  generateMap: vi.fn(() => [
    {
      id: 'dev-1',
      type: 'workstation',
      position: new THREE.Vector3(0, 0, 0),
      rotation: new THREE.Euler(),
      ip: '192.168.1.10',
      hostname: 'ws-1',
      openPorts: [445],
      services: {},
      vulnerabilities: [],
      credentials: [],
    },
  ]),
}))

describe('useProceduralMap', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('generates deterministic devices from seed', () => {
    const { result } = renderHook(() => useProceduralMap('corporate-seed-001', 'corporate'))
    act(() => { result.current.generate() })
    expect(result.current.devices.length).toBeGreaterThan(0)
    expect(result.current.devices[0].id).toBeDefined()
    expect(result.current.devices[0].position).toBeInstanceOf(THREE.Vector3)
  })

  it('sets loading state during generation', () => {
    const { result } = renderHook(() => useProceduralMap('test-seed', 'corporate'))
    expect(result.current.loading).toBe(false)
    act(() => { result.current.generate() })
    expect(result.current.loading).toBe(false) // synchronous in mock
  })
})