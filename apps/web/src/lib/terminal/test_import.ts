import { RECON_COMMANDS } from './commands/recon'
import { EXPLOIT_COMMANDS } from './commands/exploit'
import { PERSIST_COMMANDS } from './commands/persist'
import { EXFIL_COMMANDS } from './commands/exfil'
import { MONITOR_COMMANDS } from './commands/monitor'
import { DETECT_COMMANDS } from './commands/detect'
import { RESPOND_COMMANDS } from './commands/respond'
import { FORENSICS_COMMANDS } from './commands/forensics'

export class CommandParser {
  private whitelist: Map<string, any> = new Map()

  constructor() {
    this.loadCommands()
  }

  private loadCommands() {
    this.registerCommands([])
  }

  private registerCommands(commands: any[]) {}

  renderTemplate(command: any, context: any): string {
    let output = command.template
    const ctxVars = context?.variables || {}
    const baseVariables: Record<string, string> = {
      timestamp: new Date().toISOString(),
      duration: (Math.random() * 5 + 0.5).toFixed(2),
    }
    const variables: Record<string, string> = { ...baseVariables, ...(context?.variables || {}) }

    Object.entries(variables).forEach(([key, value]) => {
      const placeholder = `{${key}}`
      output = output.split(placeholder).join(String(value))
    })

    return output
  }
}

export const commandParser = new CommandParser()