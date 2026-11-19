import { create } from 'zustand'
import * as THREE from 'three'

export interface Device {
  id: string
  type: 'router' | 'server' | 'workstation' | 'iot_camera' | 'printer' | 'plc' | 'cloud_vm' | 'switch'
  position: THREE.Vector3
  rotation: THREE.Euler
  ip: string
  hostname: string
  openPorts: number[]
  services: Record<string, string>
  vulnerabilities: string[]
  credentials: { user: string; pass: string }[]
}

interface DeviceState {
  devices: Device[]
  selectedDevice: Device | null
  terminalOpen: boolean
  terminalTarget: string | null
  terminalPosition: THREE.Vector3
  isLerping: boolean
  cameraTarget: { position: THREE.Vector3; quaternion: THREE.Quaternion; deviceId: string } | null

  setDevices: (devices: Device[]) => void
  selectDevice: (device: Device | null) => void
  startLerp: (device: Device) => void
  setLerping: (lerping: boolean) => void
  openTerminal: (deviceId: string) => void
  closeTerminal: () => void
  setTerminalPosition: (position: THREE.Vector3) => void
}

export const useDeviceStore = create<DeviceState>((set, get) => ({
  devices: [],
  selectedDevice: null,
  terminalOpen: false,
  terminalTarget: null,
  terminalPosition: new THREE.Vector3(),
  isLerping: false,
  cameraTarget: null,

  setDevices: (devices) => set({ devices }),
  selectDevice: (device) => {
    if (device) {
      get().startLerp(device)
    } else {
      set({ selectedDevice: null })
    }
  },
  startLerp: (device) => {
    const targetPosition = device.position.clone().add(new THREE.Vector3(0, 1.5, -5).applyEuler(device.rotation))
    const targetQuaternion = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, device.rotation.y + Math.PI, 0))
    set({
      cameraTarget: { position: targetPosition, quaternion: targetQuaternion, deviceId: device.id },
      isLerping: true,
      selectedDevice: device,
    })
  },
  setLerping: (lerping) => set({ isLerping: lerping }),
  openTerminal: (deviceId) => set({ terminalOpen: true, terminalTarget: deviceId }),
  closeTerminal: () => set({ terminalOpen: false, terminalTarget: null }),
  setTerminalPosition: (position) => set({ terminalPosition: position }),
}))