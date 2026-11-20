import { Command, ParsedCommand, CommandContext } from './types'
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
  private history: string[] = []
  private maxHistory = 100

  constructor() {
    this.loadCommands()
  }

  private loadCommands() {
    this.registerCommands(RECON_COMMANDS)
    this.registerCommands(EXPLOIT_COMMANDS)
    this.registerCommands(PERSIST_COMMANDS)
    this.registerCommands(EXFIL_COMMANDS)
    this.registerCommands(MONITOR_COMMANDS)
    this.registerCommands(DETECT_COMMANDS)
    this.registerCommands(RESPOND_COMMANDS)
    this.registerCommands(FORENSICS_COMMANDS)
  }

  private registerCommands(commands: any[]) {
    commands.forEach((cmd: any) => {
      this.whitelist.set(cmd.name, cmd)
      cmd.aliases.forEach((alias: string) => {
        this.whitelist.set(alias, cmd)
      })
    })
  }

  parse(input: string): { valid: boolean; command?: any; args: string[]; error?: string } {
    const trimmed = input.trim()
    if (!trimmed) {
      return { valid: false, args: [], error: 'Empty command' }
    }

    const parts = this.splitArgs(trimmed)
    const commandName = parts[0].toLowerCase()
    const args = parts.slice(1)

    const command = this.whitelist.get(commandName)
    if (!command) {
      return { valid: false, args, error: `Unknown command: ${commandName}` }
    }

    // Check min/max args
    if (command.minArgs !== undefined && args.length < command.minArgs) {
      return { valid: false, args, error: `Command ${command.name} requires at least ${command.minArgs} arguments` }
    }
    if (command.maxArgs !== undefined && args.length > command.maxArgs) {
      return { valid: false, args, error: `Command ${command.name} accepts at most ${command.maxArgs} arguments` }
    }

    this.addToHistory(trimmed)

    return { valid: true, command, args }
  }

  private splitArgs(input: string): string[] {
    const args: string[] = []
    let current = ''
    let inQuotes = false
    let quoteChar = ''

    for (let i = 0; i < input.length; i++) {
      const char = input[i]

      if ((char === '"' || char === "'") && !inQuotes) {
        inQuotes = true
        quoteChar = char
      } else if (char === quoteChar && inQuotes) {
        inQuotes = false
        quoteChar = ''
      } else if (char === ' ' && !inQuotes) {
        if (current) {
          args.push(current)
          current = ''
        }
      } else {
        current += char
      }
    }

    if (current) args.push(current)
    return args
  }

  autocomplete(prefix: string): string[] {
    const lower = prefix.toLowerCase()
    const matches: string[] = []

    this.whitelist.forEach((cmd: any, name: string) => {
      if (name.startsWith(lower) && !matches.includes(cmd.name)) {
        matches.push(cmd.name)
      }
    })

    return matches.sort()
  }

  getHelp(commandName?: string): string {
    if (!commandName) {
      const categories = new Set<string>()
      this.whitelist.forEach((cmd: any) => {
        categories.add(cmd.category)
      })
      return `Available categories: ${Array.from(categories).join(', ')}\nType 'help <command>' for details`
    }

    const cmd = this.whitelist.get(commandName.toLowerCase())
    if (!cmd) return `Unknown command: ${commandName}`

    return `${cmd.name} - ${cmd.help}\nCategory: ${cmd.category} | Team: ${cmd.team}\nUsage: ${cmd.name} ${cmd.minArgs ? '[args...]' : ''}`
  }

  renderTemplate(command: any, context: any): string {
    let output = command.template

    // Replace variables
    const ctxVars = context?.variables || {}
    const baseVariables: Record<string, string> = {
      timestamp: new Date().toISOString(),
      duration: (Math.random() * 5 + 0.5).toFixed(2),
    }
    const mergedVars = Object.assign({}, baseVariables, context?.variables || {})
    const variables: Record<string, string> = mergedVars

    const entries = Object.entries(variables)
    entries.forEach((entry: any) => {
      const key = entry[0]
      const value = entry[1]
      const placeholder = `{${key}}`
      output = output.split(placeholder).join(String(value))
    })

    return output
  }

  addToHistory(command: string) {
    this.history.unshift(command)
    if (this.history.length > this.maxHistory) {
      this.history.pop()
    }
  }

  getHistory(): string[] {
    return [...this.history]
  }

  clearHistory() {
    this.history = []
  }

  getAllCommands(): any[] {
    const unique = new Map()
    this.whitelist.forEach((cmd: any) => {
      if (!unique.has(cmd.name)) unique.set(cmd.name, cmd)
    })
    return Array.from(unique.values())
  }

  getCommandsByTeam(team: 'red' | 'blue' | 'both'): any[] {
    return this.getAllCommands().filter((cmd: any) => cmd.team === team || cmd.team === 'both')
  }

  getCommandsByCategory(category: string): any[] {
    return this.getAllCommands().filter((cmd: any) => cmd.category === category)
  }
}

export const commandParser = new CommandParser()