import { useDeviceStore } from '@/store/useDeviceStore'
import { useMissionStore } from '@/store/useMissionStore'
import { supabase } from '@/lib/supabase'

interface TerminalCommand {
  command: string
  deviceId: string
  missionId: string
}

export interface TerminalResponse {
  output: string
  flag?: string
  xp?: number
  nextStep?: string
  error?: string
}

class TerminalBridge {
  private ws: WebSocket | null = null
  private reconnectAttempts = 0
  private maxReconnectAttempts = 5
  private reconnectDelay = 1000
  private messageQueue: TerminalCommand[] = []
  private listeners: ((response: TerminalResponse) => void)[] = []

  connect() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:'
    const wsUrl = `${protocol}//${window.location.host}/functions/v1/terminal`

    this.ws = new WebSocket(wsUrl)

    this.ws.onopen = () => {
      console.log('Terminal WebSocket connected')
      this.reconnectAttempts = 0
      this.flushQueue()
    }

    this.ws.onmessage = (event) => {
      try {
        const response: TerminalResponse = JSON.parse(event.data)
        this.listeners.forEach((listener) => listener(response))
      } catch (e) {
        console.error('Failed to parse terminal response:', e)
      }
    }

    this.ws.onclose = () => {
      console.log('Terminal WebSocket disconnected')
      this.attemptReconnect()
    }

    this.ws.onerror = (error) => {
      console.error('Terminal WebSocket error:', error)
    }
  }

  private attemptReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = this.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1)
      console.log(`Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`)
      setTimeout(() => this.connect(), delay)
    }
  }

  private flushQueue() {
    while (this.messageQueue.length > 0 && this.ws?.readyState === WebSocket.OPEN) {
      const command = this.messageQueue.shift()
      if (command) this.send(command)
    }
  }

  send(command: TerminalCommand) {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(command))
    } else {
      this.messageQueue.push(command)
    }
  }

  subscribe(listener: (response: TerminalResponse) => void) {
    this.listeners.push(listener)
    return () => {
      const index = this.listeners.indexOf(listener)
      if (index > -1) this.listeners.splice(index, 1)
    }
  }

  disconnect() {
    if (this.ws) {
      this.ws.close()
      this.ws = null
    }
    this.messageQueue = []
    this.listeners = []
  }
}

export const terminalBridge = new TerminalBridge()

export function useTerminalBridge() {
  const { terminalOpen, terminalTarget } = useDeviceStore()
  const currentMission = useMissionStore((s) => s.currentMission)

  const sendCommand = (command: string) => {
    if (!terminalTarget || !currentMission) return
    terminalBridge.send({
      command,
      deviceId: terminalTarget,
      missionId: currentMission.id,
    })
  }

  return { sendCommand }
}

export async function executeCommand(command: string, deviceId: string, missionId: string): Promise<TerminalResponse> {
  const { data, error } = await supabase.functions.invoke('terminal', {
    body: { command, deviceId, missionId },
  })

  if (error) throw new Error(error.message)
  return data as TerminalResponse
}