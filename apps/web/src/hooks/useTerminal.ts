import { useEffect, useRef, useState, useCallback } from 'react'
import { useDeviceStore } from '@/store/useDeviceStore'
import { useMissionStore } from '@/store/useMissionStore'
import { terminalBridge, TerminalResponse } from '@/components/Terminal/TerminalBridge'

export function useTerminal() {
  const { terminalOpen, terminalTarget, terminalPosition, closeTerminal } = useDeviceStore()
  const currentMission = useMissionStore((s) => s.currentMission)
  const [output, setOutput] = useState<string>('')
  const [connected, setConnected] = useState(false)
  const terminalRef = useRef<HTMLDivElement>(null)

  // Connect to WebSocket when terminal opens
  useEffect(() => {
    if (terminalOpen && terminalTarget && currentMission) {
      terminalBridge.connect()
      terminalBridge.subscribe(handleResponse)
      setConnected(true)

      return () => {
        terminalBridge.subscribe(() => {}) // unsubscribe
        setConnected(false)
      }
    } else {
      terminalBridge.disconnect()
      setConnected(false)
    }
  }, [terminalOpen, terminalTarget, currentMission])

  const handleResponse = useCallback((response: TerminalResponse) => {
    if (response.output) {
      setOutput((prev) => prev + response.output + '\n')
    }
    if (response.flag) {
      // Flag submitted successfully
      console.log('Flag submitted:', response.flag)
    }
    if (response.xp) {
      // XP earned
      console.log('XP earned:', response.xp)
    }
    if (response.nextStep) {
      // Mission advanced
      console.log('Next step:', response.nextStep)
    }
    if (response.error) {
      setOutput((prev) => prev + `\n\x1b[31mError: ${response.error}\x1b[0m\n`)
    }
  }, [])

  const sendCommand = useCallback((command: string) => {
    if (!terminalTarget || !currentMission) return
    terminalBridge.send({
      command,
      deviceId: terminalTarget,
      missionId: currentMission.id,
    })
    setOutput((prev) => prev + `\n\x1b[33m$ ${command}\x1b[0m\n`)
  }, [terminalTarget, currentMission])

  const clearOutput = useCallback(() => {
    setOutput('')
  }, [])

  return {
    terminalRef,
    output,
    connected,
    sendCommand,
    clearOutput,
  }
}