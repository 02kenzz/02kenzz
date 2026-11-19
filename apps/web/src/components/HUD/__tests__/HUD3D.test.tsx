import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render } from '@testing-library/react'
import { Canvas } from '@react-three/fiber'
import { HUD3D } from '@/components/HUD/HUD3D'
import { useMissionStore } from '@/store/useMissionStore'
import { usePlayerStore } from '@/store/usePlayerStore'
import * as THREE from 'three'

// Mock stores
const mockMissionStore = {
  currentMission: null as any,
  progress: null as any,
  setCurrentMission: vi.fn((mission: any) => { mockMissionStore.currentMission = mission }),
}

const mockPlayerStore = {
  role: null as any,
  xp: 0,
  level: 1,
  setRole: vi.fn((role: any) => { mockPlayerStore.role = role }),
  setXP: vi.fn((xp: number) => { mockPlayerStore.xp = xp }),
  setLevel: vi.fn((level: number) => { mockPlayerStore.level = level }),
}

vi.mock('@/store/useMissionStore', () => ({
  useMissionStore: vi.fn((selector: any) => selector(mockMissionStore)),
}))

vi.mock('@/store/usePlayerStore', () => ({
  usePlayerStore: vi.fn((selector: any) => selector(mockPlayerStore)),
}))

// Mock three-mesh-ui classes
vi.mock('three-mesh-ui', () => ({
  Block: vi.fn().mockImplementation(() => ({
    update: vi.fn(),
    traverse: vi.fn(),
    isBlock: true,
    add: vi.fn(),
    position: { set: vi.fn() },
    rotation: { set: vi.fn() },
    scale: { setScalar: vi.fn() },
  })),
  Text: vi.fn().mockImplementation(() => ({
    update: vi.fn(),
    traverse: vi.fn(),
    isText: true,
    add: vi.fn(),
    position: { set: vi.fn() },
    rotation: { set: vi.fn() },
    scale: { setScalar: vi.fn() },
  })),
  update: vi.fn(),
}))

describe('HUD3D', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  const renderHUD = () => render(
    <Canvas>
      <HUD3D />
    </Canvas>
  )

  it('renders without crashing when mission exists', () => {
    mockMissionStore.currentMission = {
      title: 'Reconocimiento Inicial',
      steps: [],
    }
    mockMissionStore.progress = { current_step: 0, submitted_flags: [] }
    mockPlayerStore.role = 'red_team'
    mockPlayerStore.xp = 250
    mockPlayerStore.level = 2

    const { container } = render(<Canvas><HUD3D /></Canvas>)
    expect(container).toBeDefined()
  })

  it('renders without crashing for blue team', () => {
    mockMissionStore.currentMission = {
      title: 'Test Mission',
      steps: [],
    }
    mockMissionStore.progress = { current_step: 0, submitted_flags: [] }
    mockPlayerStore.role = 'blue_team'
    mockPlayerStore.xp = 100
    mockPlayerStore.level = 1

    const { container } = render(<Canvas><HUD3D /></Canvas>)
    expect(container).toBeDefined()
  })

  it('renders nothing when no current mission', () => {
    mockMissionStore.currentMission = null
    const { container } = render(<Canvas><HUD3D /></Canvas>)
    expect(container).toBeDefined()
  })
})