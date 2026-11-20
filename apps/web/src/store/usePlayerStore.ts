import { create } from 'zustand'
import * as THREE from 'three'
import { calculateLevel, calculateSkillPoints, checkLevelUp } from '@/lib/mission/progression'

interface PlayerState {
  role: 'red_team' | 'blue_team' | null
  xp: number
  level: number
  skillPoints: number
  position: THREE.Vector3
  rotation: THREE.Euler

  setRole: (role: 'red_team' | 'blue_team') => void
  setXP: (xp: number) => void
  addXP: (amount: number) => void
  setLevel: (level: number) => void
  setSkillPoints: (points: number) => void
  addSkillPoints: (amount: number) => void
  setPosition: (position: THREE.Vector3) => void
  setRotation: (rotation: THREE.Euler) => void

  // Level up integration
  checkAndApplyLevelUp: (oldXP: number, newXP: number) => void
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  role: null,
  xp: 0,
  level: 1,
  skillPoints: 0,
  position: new THREE.Vector3(0, 1.6, 0),
  rotation: new THREE.Euler(0, 0, 0),

  setRole: (role) => set({ role }),
  setXP: (xp) => set({ xp }),
  addXP: (amount) => set((state) => {
    const oldXP = state.xp
    const newXP = state.xp + amount

    // Check for level up
    if (checkLevelUp(oldXP, oldXP + amount)) {
      const newLevel = calculateLevel(oldXP + amount)
      const skillPointsGained = newLevel - state.level
      return {
        xp: oldXP + amount,
        level: newLevel,
        skillPoints: state.skillPoints + skillPointsGained
      }
    }

    return { xp: oldXP + amount }
  }),
  setLevel: (level) => set({ level }),
  setSkillPoints: (points) => set({ skillPoints: points }),
  addSkillPoints: (amount) => set((state) => ({ skillPoints: state.skillPoints + amount })),
  setPosition: (position) => set({ position }),
  setRotation: (rotation) => set({ rotation }),

  checkAndApplyLevelUp: (oldXP: number, newXP: number) => {
    if (checkLevelUp(oldXP, newXP)) {
      const newLevel = calculateLevel(newXP)
      const skillPointsGained = newLevel - get().level
      set({ level: newLevel, skillPoints: get().skillPoints + skillPointsGained })
    }
  }
}))