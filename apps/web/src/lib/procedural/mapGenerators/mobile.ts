import { mulberry32, stringToSeed } from '../mulberry32'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '../deviceTypes'
import * as THREE from 'three'

interface GenerateOptions {
  seed: string
  deviceCount?: number
}

export function generateMobileMap({ seed, deviceCount = 15 }: GenerateOptions): Device[] {
  const rng = mulberry32(stringToSeed(seed))
  const devices: Device[] = []
  let deviceIndex = 0

  const addDevice = (type: DeviceType, position: THREE.Vector3, rotation: THREE.Euler, overrides: Partial<Device> = {}) => {
    const config = getDeviceTypeConfig(type)
    const ip = `10.10.10.${10 + deviceIndex}`
    devices.push({
      id: `mobile-${type}-${deviceIndex}`,
      type,
      position: position.clone(),
      rotation: rotation.clone(),
      ip,
      hostname: `${type}-${deviceIndex}.mobile`,
      openPorts: [...config.ports],
      services: {},
      vulnerabilities: [...config.vulnerabilities],
      credentials: [],
      ...overrides,
    })
    deviceIndex++
  }

  // Mobile Device (Phone) at center
  addDevice('workstation', new THREE.Vector3(0, 0, 0), new THREE.Euler(0, 0, 0))

  // Apps on device (represented as cloud VMs)
  const apps = ['banking', 'email', 'social', 'vpn', 'mdm']
  apps.forEach((app, i) => {
    const angle = (i / apps.length) * Math.PI * 2
    const radius = 6
    addDevice(
      'cloud_vm',
      new THREE.Vector3(Math.cos(angle) * radius, 2, Math.sin(angle) * radius),
      new THREE.Euler(-Math.PI / 6, angle + Math.PI, 0)
    )
  })

  // MDM Server
  addDevice('server', new THREE.Vector3(0, 5, 15), new THREE.Euler(0, Math.PI, 0))

  // VPN Gateway
  addDevice('router', new THREE.Vector3(0, 3, -10), new THREE.Euler(0, 0, 0))

  // Corporate Gateway
  addDevice('router', new THREE.Vector3(0, 0, -20), new THREE.Euler(0, Math.PI, 0))

  return devices.slice(0, deviceCount)
}