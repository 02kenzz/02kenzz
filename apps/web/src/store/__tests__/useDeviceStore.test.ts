import { act } from 'react'
import { describe, it, expect } from 'vitest'
import { useDeviceStore } from '@/store/useDeviceStore'
import * as THREE from 'three'

describe('useDeviceStore', () => {
  it('selectDevice sets selectedDevice and starts lerp', () => {
  const device = { id: 'dev-1', type: 'workstation' as const, position: new THREE.Vector3(0,0,0), rotation: new THREE.Euler(), ip: '192.168.1.50', hostname: 'ws-1', openPorts: [445], services: {}, vulnerabilities: [], credentials: [] }
  act(() => { useDeviceStore.getState().selectDevice(device) })
  expect(useDeviceStore.getState().selectedDevice).toEqual(device)
  expect(useDeviceStore.getState().isLerping).toBe(true)
  })
})