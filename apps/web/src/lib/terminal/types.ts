export interface Device {
  id: string
  type: string
  position: { x: number; y: number; z: number }
  rotation: { x: number; y: number; z: number }
  ip: string
  hostname: string
  openPorts: number[]
  services: Record<string, string>
  vulnerabilities: string[]
  credentials: { user: string; pass: string }[]
}

export interface Mission {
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

export interface MissionStep {
  id: string
  type: 'move' | 'interact' | 'command' | 'submit_flag'
  target: string
  command?: string
  description: string
  completed: boolean
}

export interface MissionFlag {
  id: string
  flag_hash: string
  xp: number
}

export interface Command {
  name: string
  aliases: string[]
  category: 'recon' | 'exploit' | 'persist' | 'exfil' | 'monitor' | 'detect' | 'respond' | 'forensics'
  team: 'red' | 'blue' | 'both'
  help: string
  template: string
  minArgs?: number
  maxArgs?: number
}

export interface ParsedCommand {
  valid: boolean
  command?: Command
  args: string[]
  error?: string
}

export interface CommandContext {
  device: any
  target?: any
  mission: Mission
  variables: Record<string, string>
}