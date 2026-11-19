import { useMemo } from 'react'
import { InstancedMesh, MeshStandardMaterial, BoxGeometry, CylinderGeometry, SphereGeometry, Matrix4, Vector3, Euler, Quaternion } from 'three'
import { Device } from '@/store/useDeviceStore'
import { DeviceType, getDeviceTypeConfig } from '@/lib/procedural/deviceTypes'
import * as THREE from 'three'

interface DeviceInstancesProps {
  devices: Device[]
}

export function DeviceInstances({ devices }: DeviceInstancesProps) {
  const meshes = useMemo(() => {
    const meshMap: Record<DeviceType, InstancedMesh<BoxGeometry | CylinderGeometry | SphereGeometry, MeshStandardMaterial>> = {} as any

    // Group devices by type
    const devicesByType: Record<DeviceType, Device[]> = {
      router: [],
      server: [],
      workstation: [],
      iot_camera: [],
      printer: [],
      plc: [],
      cloud_vm: [],
      switch: [],
    }

    devices.forEach((device) => {
      devicesByType[device.type].push(device)
    })

    Object.entries(devicesByType).forEach(([type, typeDevices]) => {
      if (typeDevices.length === 0) return

      const config = getDeviceTypeConfig(type as DeviceType)
      let geometry: BoxGeometry | CylinderGeometry | SphereGeometry

      switch (config.mesh) {
        case 'cylinder':
          geometry = new CylinderGeometry(config.scale.x, config.scale.x, config.scale.y, 8)
          break
        case 'sphere':
          geometry = new SphereGeometry(config.scale.x, 16, 16)
          break
        default:
          geometry = new BoxGeometry(config.scale.x, config.scale.y, config.scale.z)
      }

      const material = new MeshStandardMaterial({
        color: config.color,
        roughness: 0.7,
        metalness: 0.3,
      })

      const mesh = new InstancedMesh(geometry, material, typeDevices.length)
      mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage)
      mesh.count = typeDevices.length

      typeDevices.forEach((device, index) => {
        const matrix = new Matrix4()
        const position = new Vector3().copy(device.position)
        const rotation = new Euler().copy(device.rotation)
        const quaternion = new Quaternion().setFromEuler(rotation)
        matrix.compose(position, quaternion, new Vector3(1, 1, 1))
        mesh.setMatrixAt(index, matrix)
        mesh.setColorAt(index, new THREE.Color(config.color))
      })

      mesh.instanceMatrix.needsUpdate = true
      if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true

      // Store deviceId for raycasting
      typeDevices.forEach((device, index) => {
        ;(mesh as any).userData = { deviceId: device.id }
      })

      meshMap[type as DeviceType] = mesh
    })

    return meshMap
  }, [devices])

  return (
    <group>
      {Object.values(meshes).map((mesh, index) => (
        <primitive key={index} object={mesh} />
      ))}
    </group>
  )
}