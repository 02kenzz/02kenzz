import { describe, it, expect } from 'vitest'
import { CommandParser } from '@/lib/terminal/CommandParser'

describe('CommandParser', () => {
  it('parses valid command with args', () => {
    const parser = new CommandParser()
    const result = parser.parse('nmap -sS 192.168.1.0/24')
    expect(result.valid).toBe(true)
    expect(result.command?.name).toBe('nmap')
    expect(result.args).toEqual(['-sS', '192.168.1.0/24'])
  })

  it('rejects unknown command', () => {
    const parser = new CommandParser()
    const result = parser.parse('unknowncmd')
    expect(result.valid).toBe(false)
  })

  it('autocomplete returns matching commands', () => {
    const parser = new CommandParser()
    const matches = parser.autocomplete('nm')
    expect(matches).toContain('nmap')
  })
})