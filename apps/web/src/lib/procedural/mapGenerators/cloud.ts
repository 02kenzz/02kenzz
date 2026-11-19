import { mulberry32, stringToSeed } from '../mulberry32'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '../deviceTypes'
import * as THREE from 'three'

interface GenerateOptions {
  seed: string
  deviceCount?: number
}

export function generateCloudMap({ seed, deviceCount = 25 }: GenerateOptions): Device[] {
  const rng = mulberry32(stringToSeed(seed))
  const devices: Device[] = []
  let deviceIndex = 0

  const addDevice = (type: DeviceType, position: THREE.Vector3, rotation: THREE.Euler, overrides: Partial<Device> = {}) => {
    const config = getDeviceTypeConfig(type)
    const ip = `10.0.${Math.floor(deviceIndex / 254)}.${(deviceIndex % 254) + 1}`
    devices.push({
      id: `cloud-${type}-${deviceIndex}`,
      type,
      position: position.clone(),
      rotation: rotation.clone(),
      ip,
      hostname: `${type}-${deviceIndex}.cloud.internal`,
      openPorts: [...config.ports],
      services: {},
      vulnerabilities: [...config.vulnerabilities],
      credentials: [],
      ...overrides,
    })
    deviceIndex++
  }

  // Load Balancer
  addDevice('router', new THREE.Vector3(0, 5, 0), new THREE.Euler(0, 0, 0))

  // Cloud VMs (12) - arranged in grid
  const vmCount = 12
  const cols = 4
  for (let i = 0; i < vmCount; i++) {
    const col = i % cols
    const row = Math.floor(i / cols)
    addDevice(
      'cloud_vm',
      new THREE.Vector3((col - 1.5) * 8, 5, (row - 1) * 8),
      new THREE.Euler(0, 0, 0)
    )
  }

  // Managed Database
  addDevice('server', new THREE.Vector3(-12, 5, 0), new THREE.Euler(0, Math.PI / 2, 0))

  // VPC Peering Router
  addDevice('router', new THREE.Vector3(12, 5, 0), new THREE.Euler(0, -Math.PI / 2, 0))

  // Firewall
  addDevice('router', new THREE.Vector3(0, 5, -15), new THREE.Euler(0, Math.PI, 0))

  return devices.slice(0, deviceCount)
}