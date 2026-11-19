export const isMobile = /Mobi|Android/i.test(navigator.userAgent)

export const quality = isMobile ? 'low' : 'high'

export const getQualitySettings = () => ({
  isMobile,
  quality,
  fogDistance: isMobile ? 100 : 200,
  shadowMapSize: isMobile ? 1024 : 2048,
  dpr: isMobile ? 1 : [1, 2] as [number, number],
  maxDevices: isMobile ? 200 : 500,
})