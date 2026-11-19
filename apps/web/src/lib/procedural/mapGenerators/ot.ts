import { mulberry32, stringToSeed } from '../mulberry32'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '../deviceTypes'
import * as THREE from 'three'

interface GenerateOptions {
  seed: string
  deviceCount?: number
}

export function generateOTMap({ seed, deviceCount = 25 }: GenerateOptions): Device[] {
  const rng = mulberry32(stringToSeed(seed))
  const devices: Device[] = []
  let deviceIndex = 0

  const addDevice = (type: DeviceType, position: THREE.Vector3, rotation: THREE.Euler, overrides: Partial<Device> = {}) => {
    const config = getDeviceTypeConfig(type)
    const ip = `192.168.10.${10 + deviceIndex}`
    devices.push({
      id: `ot-${type}-${deviceIndex}`,
      type,
      position: position.clone(),
      rotation: rotation.clone(),
      ip,
      hostname: `${type}-${deviceIndex}.ot.local`,
      openPorts: [...config.ports],
      services: {},
      vulnerabilities: [...config.vulnerabilities],
      credentials: [],
      ...overrides,
    })
    deviceIndex++
  }

  // PLC at center
  addDevice('plc', new THREE.Vector3(0, 0, 0), new THREE.Euler(0, 0, 0))

  // Sensors (6) - around PLC
  for (let i = 0; i < 6; i++) {
    const angle = (i / 6) * Math.PI * 2
    const radius = 8 + rng() * 3
    addDevice(
      'iot_camera',
      new THREE.Vector3(Math.cos(angle) * radius, 1, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // Actuators (4)
  for (let i = 0; i < 4; i++) {
    const angle = (i / 4) * Math.PI * 2 + Math.PI / 4
    const radius = 12 + rng() * 4
    addDevice(
      'plc',
      new THREE.Vector3(Math.cos(angle) * radius, 0, Math.sin(angle) * radius),
      new THREE.Euler(0, angle + Math.PI, 0)
    )
  }

  // HMI (Human Machine Interface) - workstation
  addDevice('workstation', new THREE.Vector3(0, 0, 15), new THREE.Euler(0, Math.PI, 0))

  // Historian Server
  addDevice('server', new THREE.Vector3(0, 0, -15), new THREE.Euler(0, 0, 0))

  // DMZ Firewall
  addDevice('router', new THREE.Vector3(0, 0, 25), new THREE.Euler(0, Math.PI, 0))

  // Corporate Firewall
  addDevice('router', new THREE.Vector3(0, 0, -25), new THREE.Euler(0, 0, 0))

  return devices.slice(0, deviceCount)
}