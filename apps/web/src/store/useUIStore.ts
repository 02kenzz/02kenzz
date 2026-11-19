import { create } from 'zustand'

interface UIState {
  hudVisible: boolean
  terminalFocused: boolean
  loading: boolean
  mobileMode: boolean
  error: string | null

  setHudVisible: (visible: boolean) => void
  setTerminalFocused: (focused: boolean) => void
  setLoading: (loading: boolean) => void
  setMobileMode: (mobile: boolean) => void
  setError: (error: string | null) => void
  clearError: () => void
}

export const useUIStore = create<UIState>((set) => ({
  hudVisible: true,
  terminalFocused: false,
  loading: false,
  mobileMode: false,
  error: null,

  setHudVisible: (visible) => set({ hudVisible: visible }),
  setTerminalFocused: (focused) => set({ terminalFocused: focused }),
  setLoading: (loading) => set({ loading }),
  setMobileMode: (mobile) => set({ mobileMode: mobile }),
  setError: (error) => set({ error }),
  clearError: () => set({ error: null }),
}))