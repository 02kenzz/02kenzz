import * as THREE from 'three'

export type DeviceType = 'router' | 'server' | 'workstation' | 'iot_camera' | 'printer' | 'plc' | 'cloud_vm' | 'switch'

export interface DeviceTypeConfig {
  mesh: 'box' | 'cylinder' | 'sphere'
  color: number
  ports: number[]
  vulnerabilities: string[]
  scale: THREE.Vector3
}

export const DEVICE_TYPES: Record<DeviceType, DeviceTypeConfig> = {
  router: {
    mesh: 'box',
    color: 0x4444ff,
    ports: [22, 23, 80, 443],
    vulnerabilities: ['CVE-2023-20198', 'CVE-2023-20000'],
    scale: new THREE.Vector3(2, 1, 2),
  },
  server: {
    mesh: 'box',
    color: 0xff4444,
    ports: [22, 80, 443, 3306, 5432],
    vulnerabilities: ['CVE-2021-44228', 'CVE-2022-22965'],
    scale: new THREE.Vector3(2.5, 1.5, 3),
  },
  workstation: {
    mesh: 'box',
    color: 0x44ff44,
    ports: [445, 3389, 5985],
    vulnerabilities: ['CVE-2017-0144', 'CVE-2020-1472'],
    scale: new THREE.Vector3(1.5, 2, 1.5),
  },
  iot_camera: {
    mesh: 'cylinder',
    color: 0xffaa00,
    ports: [80, 554, 8080],
    vulnerabilities: ['default_creds', 'CVE-2017-8225'],
    scale: new THREE.Vector3(0.5, 1, 0.5),
  },
  printer: {
    mesh: 'box',
    color: 0x888888,
    ports: [9100, 515, 631],
    vulnerabilities: ['CVE-2021-34527', 'CVE-2020-1048'],
    scale: new THREE.Vector3(1.5, 1, 2),
  },
  plc: {
    mesh: 'box',
    color: 0xff00ff,
    ports: [502, 44818, 102],
    vulnerabilities: ['CVE-2020-14500', 'CVE-2019-10915'],
    scale: new THREE.Vector3(2, 1, 1.5),
  },
  cloud_vm: {
    mesh: 'sphere',
    color: 0x00ffff,
    ports: [22, 443, 8080, 3306],
    vulnerabilities: ['SSRF', 'CVE-2021-34527'],
    scale: new THREE.Vector3(1.5, 1.5, 1.5),
  },
  switch: {
    mesh: 'box',
    color: 0x222222,
    ports: [],
    vulnerabilities: [],
    scale: new THREE.Vector3(3, 0.5, 2),
  },
}

export function getDeviceTypeConfig(type: DeviceType): DeviceTypeConfig {
  return DEVICE_TYPES[type]
}