import { RECON_COMMANDS } from './recon'
import { EXPLOIT_COMMANDS } from './exploit'
import { PERSIST_COMMANDS } from './persist'
import { EXFIL_COMMANDS } from './exfil'
import { MONITOR_COMMANDS } from './monitor'
import { DETECT_COMMANDS } from './detect'
import { RESPOND_COMMANDS } from './respond'
import { FORENSICS_COMMANDS } from './forensics'

export { RECON_COMMANDS } from './recon'
export { EXPLOIT_COMMANDS } from './exploit'
export { PERSIST_COMMANDS } from './persist'
export { EXFIL_COMMANDS } from './exfil'
export { MONITOR_COMMANDS } from './monitor'
export { DETECT_COMMANDS } from './detect'
export { RESPOND_COMMANDS } from './respond'
export { FORENSICS_COMMANDS } from './forensics'

export const ALL_COMMANDS = [
  ...RECON_COMMANDS,
  ...EXPLOIT_COMMANDS,
  ...PERSIST_COMMANDS,
  ...EXFIL_COMMANDS,
  ...MONITOR_COMMANDS,
  ...DETECT_COMMANDS,
  ...RESPOND_COMMANDS,
  ...FORENSICS_COMMANDS,
]

export const COMMANDS_BY_TEAM = {
  red: [
    ...RECON_COMMANDS.filter((c: any) => c.team === 'red' || c.team === 'both'),
    ...EXPLOIT_COMMANDS.filter((c: any) => c.team === 'red' || c.team === 'both'),
    ...PERSIST_COMMANDS.filter((c: any) => c.team === 'red' || c.team === 'both'),
    ...EXFIL_COMMANDS.filter((c: any) => c.team === 'red' || c.team === 'both'),
  ],
  blue: [
    ...MONITOR_COMMANDS.filter((c: any) => c.team === 'blue' || c.team === 'both'),
    ...DETECT_COMMANDS.filter((c: any) => c.team === 'blue' || c.team === 'both'),
    ...RESPOND_COMMANDS.filter((c: any) => c.team === 'blue' || c.team === 'both'),
    ...FORENSICS_COMMANDS.filter((c: any) => c.team === 'blue' || c.team === 'both'),
    ...RECON_COMMANDS.filter((c: any) => c.team === 'blue' || c.team === 'both'),
  ],
}

export const COMMANDS_BY_CATEGORY = {
  recon: RECON_COMMANDS,
  exploit: EXPLOIT_COMMANDS,
  persist: PERSIST_COMMANDS,
  exfil: EXFIL_COMMANDS,
  monitor: MONITOR_COMMANDS,
  detect: DETECT_COMMANDS,
  respond: RESPOND_COMMANDS,
  forensics: FORENSICS_COMMANDS,
}