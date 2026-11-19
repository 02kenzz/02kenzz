import { mulberry32, stringToSeed } from '../mulberry32'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '../deviceTypes'
import * as THREE from 'three'

interface GenerateOptions {
  seed: string
  deviceCount?: number
}

export function generateCorporateMap({ seed, deviceCount = 25 }: GenerateOptions): Device[] {
  const rng = mulberry32(stringToSeed(seed))
  const devices: Device[] = []
  let deviceIndex = 0

  const addDevice = (type: DeviceType, position: THREE.Vector3, rotation: THREE.Euler, overrides: Partial<Device> = {}) => {
    const config = getDeviceTypeConfig(type)
    const ip = `192.168.1.${10 + deviceIndex}`
    devices.push({
      id: `corp-${type}-${deviceIndex}`,
      type,
      position: position.clone(),
      rotation: rotation.clone(),
      ip,
      hostname: `${type}-${deviceIndex}.corp.local`,
      openPorts: [...config.ports],
      services: {},
      vulnerabilities: [...config.vulnerabilities],
      credentials: [],
      ...overrides,
    })
    deviceIndex++
  }

  // Router at center
  addDevice('router', new THREE.Vector3(0, 0, 0), new THREE.Euler(0, 0, 0))

  // Switch connected to router
  addDevice('switch', new THREE.Vector3(0, 0, -10), new THREE.Euler(0, 0, 0))

  // Workstations (8)
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2
    const radius = 15 + rng() * 5
    addDevice(
      'workstation',
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // Servers (4)
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
    const radius = 20 + rng() * 5
    addDevice(
      'server',
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // Printers (3)
  for (let i = 0; i < 3; i++) {
    const angle = rng() * Math.PI * 2
    const radius = 12 + rng() * 8
    addDevice(
      'printer',
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // IoT Cameras (4)
  for (let i = 0; i < 4; i++) {
    const angle = rng() * Math.PI * 2
    const radius = 25 + rng() * 10
    addDevice(
      'iot_camera',
      new THREE.Vector3(Math.cos(angle) * radius, 3, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // Firewall at edge
  addDevice('router', new THREE.Vector3(0, 0, -30), new THREE.Euler(0, Math.PI, 0))

  return devices.slice(0, deviceCount)
}