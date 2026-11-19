import { create } from 'zustand'
import * as THREE from 'three'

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
}

export const usePlayerStore = create<PlayerState>((set) => ({
  role: null,
  xp: 0,
  level: 1,
  skillPoints: 0,
  position: new THREE.Vector3(0, 1.6, 0),
  rotation: new THREE.Euler(0, 0, 0),

  setRole: (role) => set({ role }),
  setXP: (xp) => set({ xp }),
  addXP: (amount) => set((state) => ({ xp: state.xp + amount })),
  setLevel: (level) => set({ level }),
  setSkillPoints: (points) => set({ skillPoints: points }),
  addSkillPoints: (amount) => set((state) => ({ skillPoints: state.skillPoints + amount })),
  setPosition: (position) => set({ position }),
  setRotation: (rotation) => set({ rotation }),
}))