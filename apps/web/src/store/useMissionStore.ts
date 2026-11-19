import { create } from 'zustand'
import { Device } from './useDeviceStore'

interface MissionStep {
  id: string
  type: 'move' | 'interact' | 'command' | 'submit_flag'
  target: string
  command?: string
  description: string
  completed: boolean
}

interface MissionFlag {
  id: string
  flag_hash: string
  xp: number
}

interface Mission {
  id: string
  role: 'red_team' | 'blue_team' | 'tutorial'
  map_type: 'corporate' | 'cloud' | 'ot' | 'home' | 'mobile'
  difficulty: number
  title: string
  description: string
  steps: MissionStep[]
  flags: MissionFlag[]
  xp_reward: number
  seed: string
  seed_hmac: string
}

interface Progress {
  current_step: number
  completed_steps: string[]
  submitted_flags: string[]
  xp_earned: number
  completed: boolean
}

interface MissionState {
  currentMission: Mission | null
  progress: Progress | null
  seed: string
  devices: Device[]

  setCurrentMission: (mission: Mission) => void
  setProgress: (progress: Progress) => void
  setSeed: (seed: string) => void
  setDevices: (devices: Device[]) => void
  advanceStep: () => void
  submitFlag: (flagId: string) => void
  completeMission: (xp: number) => void
}

export const useMissionStore = create<MissionState>((set) => ({
  currentMission: null,
  progress: null,
  seed: '',
  devices: [],

  setCurrentMission: (mission) => set({ currentMission: mission, progress: { current_step: 0, completed_steps: [], submitted_flags: [], xp_earned: 0, completed: false } }),
  setProgress: (progress) => set({ progress }),
  setSeed: (seed) => set({ seed }),
  setDevices: (devices) => set({ devices }),
  advanceStep: () => set((state) => ({
    progress: state.progress ? { ...state.progress, current_step: state.progress.current_step + 1 } : null
  })),
  submitFlag: (flagId) => set((state) => ({
    progress: state.progress ? { ...state.progress, submitted_flags: [...state.progress.submitted_flags, flagId] } : null
  })),
  completeMission: (xp) => set((state) => ({
    progress: state.progress ? { ...state.progress, completed: true, xp_earned: xp } : null
  })),
}))