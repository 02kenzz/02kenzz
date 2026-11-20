import { describe, it, expect, vi, beforeEach } from 'vitest'
import { CommandParser } from '@/lib/terminal/CommandParser'

describe('CommandParser', () => {
  let parser: CommandParser

  beforeEach(() => {
    parser = new CommandParser()
  })

  it('parses valid nmap command', () => {
    const result = parser.parse('nmap -sS 192.168.1.0/24')
    expect(result.valid).toBe(true)
    expect(result.command?.name).toBe('nmap')
    expect(result.args).toEqual(['-sS', '192.168.1.0/24'])
  })

  it('rejects unknown command', () => {
    const result = parser.parse('unknowncmd')
    expect(result.valid).toBe(false)
    expect(result.error).toContain('Unknown command')
  })

  it('autocomplete returns matching commands', () => {
    const matches = parser.autocomplete('nm')
    expect(matches).toContain('nmap')
  })

  it('returns help for known command', () => {
    const help = parser.getHelp('nmap')
    expect(help).toContain('nmap')
    expect(help).toContain('Network exploration')
  })

  it('returns error for unknown command help', () => {
    const help = parser.getHelp('unknowncmd')
    expect(help).toContain('Unknown command')
  })

  it('renders template with variables', () => {
    const parser = new CommandParser()
    const command = { template: 'Hello {timestamp} - {device.ip}' }
    const context = { variables: { 'device.ip': '192.168.1.50' } }
    const result = parser.renderTemplate(command, { variables: { 'device.ip': '192.168.1.50' } })
    expect(result).toContain('Hello ')
    expect(result).toContain('192.168.1.50')
  })
})