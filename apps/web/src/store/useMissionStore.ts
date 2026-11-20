import { create } from 'zustand'
import { Device } from './useDeviceStore'
import { advanceStep, submitFlag, calculateLevel, calculateSkillPoints, getMissionCompleteXP, checkLevelUp } from '@/lib/mission/progression'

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
  steps: Array<{ id: string; type: string; target?: string; command?: string; description: string }>
  flags: Array<{ id: string; flag_hash: string; xp: number }>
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
  devices: any[]

  setCurrentMission: (mission: any) => void
  setProgress: (progress: any) => void
  setSeed: (seed: string) => void
  setDevices: (devices: any[]) => void
  advanceStep: (stepXP?: number) => void
  submitFlag: (flagId: string, flagXP?: number) => void
  completeMission: (xp: number) => void
}

export const useMissionStore = create<MissionState>((set, get) => ({
  currentMission: null,
  progress: null,
  seed: '',
  devices: [],

  setCurrentMission: (mission) => set({
    currentMission: mission,
    progress: { current_step: 0, completed_steps: [], submitted_flags: [], xp_earned: 0, completed: false }
  }),
  setProgress: (progress) => set({ progress }),
  setSeed: (seed) => set({ seed }),
  setDevices: (devices) => set({ devices }),

  advanceStep: (stepXP = 50) => set((state) => {
    if (!state.progress || !state.currentMission) return state

    const result = advanceStep(
      state.progress,
      { steps: state.currentMission.steps, xp_reward: state.currentMission.xp_reward },
      50 // stepXP
    )

    return { progress: result }
  }),

  submitFlag: (flagId: string, flagXP = 50) => set((state) => {
    if (!state.progress || !state.currentMission) return state

    const result = submitFlag(
      state.progress,
      { flags: state.currentMission.flags },
      flagId,
      50 // flagXP
    )

    return { progress: result }
  }),

  completeMission: (xp: number) => set((state) => {
    if (!state.progress || !state.currentMission) return state

    const missionCompleteXP = getMissionCompleteXP(state.currentMission)
    const totalXP = state.progress.xp_earned + xp + missionCompleteXP

    return {
      progress: {
        ...state.progress,
        completed: true,
        xp_earned: state.progress.xp_earned + xp + missionCompleteXP,
        completed_at: new Date().toISOString()
      }
    }
  }),
}))