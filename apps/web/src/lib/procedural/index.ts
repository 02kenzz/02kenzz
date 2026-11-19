export { mulberry32, stringToSeed } from './mulberry32'
export { generateSeedHMAC, verifySeedHMAC } from './hmac'
export { DEVICE_TYPES, getDeviceTypeConfig, type DeviceType, type DeviceTypeConfig } from './deviceTypes'
export { generateCorporateMap } from './mapGenerators/corporate'
export { generateCloudMap } from './mapGenerators/cloud'
export { generateOTMap } from './mapGenerators/ot'
export { generateHomeMap } from './mapGenerators/home'
export { generateMobileMap } from './mapGenerators/mobile'

import { generateCorporateMap } from './mapGenerators/corporate'
import { generateCloudMap } from './mapGenerators/cloud'
import { generateOTMap } from './mapGenerators/ot'
import { generateHomeMap } from './mapGenerators/home'
import { generateMobileMap } from './mapGenerators/mobile'

export type MapType = 'corporate' | 'cloud' | 'ot' | 'home' | 'mobile'

export interface GenerateMapOptions {
  seed: string
  mapType: MapType
  deviceCount?: number
}

export function generateMap({ seed, mapType, deviceCount }: GenerateMapOptions) {
  switch (mapType) {
    case 'corporate':
      return generateCorporateMap({ seed, deviceCount })
    case 'cloud':
      return generateCloudMap({ seed, deviceCount })
    case 'ot':
      return generateOTMap({ seed, deviceCount })
    case 'home':
      return generateHomeMap({ seed, deviceCount })
    case 'mobile':
      return generateMobileMap({ seed, deviceCount })
    default:
      throw new Error(`Unknown map type: ${mapType}`)
  }
}