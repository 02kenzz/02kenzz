import { mulberry32, stringToSeed } from '../mulberry32'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '../deviceTypes'
import * as THREE from 'three'

interface GenerateOptions {
  seed: string
  deviceCount?: number
}

export function generateHomeMap({ seed, deviceCount = 15 }: GenerateOptions): Device[] {
  const rng = mulberry32(stringToSeed(seed))
  const devices: Device[] = []
  let deviceIndex = 0

  const addDevice = (type: DeviceType, position: THREE.Vector3, rotation: THREE.Euler, overrides: Partial<Device> = {}) => {
    const config = getDeviceTypeConfig(type)
    const ip = `192.168.1.${10 + deviceIndex}`
    devices.push({
      id: `home-${type}-${deviceIndex}`,
      type,
      position: position.clone(),
      rotation: rotation.clone(),
      ip,
      hostname: `${type}-${deviceIndex}.home`,
      openPorts: [...config.ports],
      services: {},
      vulnerabilities: [...config.vulnerabilities],
      credentials: [],
      ...overrides,
    })
    deviceIndex++
  }

  // Home Router at center
  addDevice('router', new THREE.Vector3(0, 0, 0), new THREE.Euler(0, 0, 0))

  // IoT Devices
  const iotDevices: DeviceType[] = ['iot_camera', 'iot_camera', 'iot_camera', 'printer']
  iotDevices.forEach((type, i) => {
    const angle = (i / iotDevices.length) * Math.PI * 2
    const radius = 5 + rng() * 3
    addDevice(
      type,
      new THREE.Vector3(Math.cos(angle) * radius, rng() * 2, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  })

  // Personal devices (laptop, phone)
  const personalDevices: DeviceType[] = ['workstation', 'workstation', 'workstation']
  personalDevices.forEach((type, i) => {
    const angle = rng() * Math.PI * 2
    const radius = 8 + rng() * 4
    addDevice(
      type,
      new THREE.Vector3(Math.cos(angle) * radius, 0.5, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  })

  // Guest network router
  addDevice('router', new THREE.Vector3(0, 0, -12), new THREE.Euler(0, Math.PI, 0))

  return devices.slice(0, deviceCount)
}