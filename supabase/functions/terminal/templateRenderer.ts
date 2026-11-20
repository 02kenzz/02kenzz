import { Command, Device, Mission } from '../../../apps/web/src/lib/terminal/types'

interface TemplateContext {
  device: Device
  target?: Device
  mission: Mission
  variables: Record<string, string>
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&')
    .replace(/</g, '<')
    .replace(/>/g, '>')
    .replace(/"/g, '"')
    .replace(/'/g, '&#039;')
}

function escapeAnsi(text: string): string {
  return text.replace(/\x1b\[[0-9;]*m/g, '')
}

export function renderTemplate(command: Command, context: TemplateContext): string {
  let output = command.template

  const baseVariables: Record<string, string> = {
    timestamp: new Date().toISOString(),
    duration: (Math.random() * 5 + 0.5).toFixed(2),
    'device.ip': context.device.ip,
    'device.hostname': context.device.hostname,
    'device.openPorts': context.device.openPorts.join(', '),
    'device.vulns': context.device.vulnerabilities.join(', '),
    'target.ip': context.target?.ip || context.device.ip,
    'target.hostname': context.target?.hostname || context.device.hostname,
    'target.openPorts': context.target?.openPorts.join(', ') || context.device.openPorts.join(', '),
    'mission.seed': context.mission.seed,
    'mission.id': context.mission.id,
    'mission.title': context.mission.title,
  }

  const mergedVars = { ...baseVariables, ...context.variables }

  Object.entries(mergedVars).forEach(([key, value]) => {
    const placeholder = `{${key}}`
    const safeValue = escapeAnsi(escapeHtml(String(value)))
    output = output.split(placeholder).join(safeValue)
  })

  return output
}

export function extractFlags(output: string): string[] {
  const flagRegex = /flag\{[^}]+\}/g
  const matches = output.match(flagRegex)
  return matches || []
}