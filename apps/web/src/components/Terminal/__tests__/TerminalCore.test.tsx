import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { TerminalCore } from '@/components/Terminal/TerminalCore'
import { Terminal } from 'xterm'

// Mock xterm
vi.mock('xterm', () => ({
  Terminal: vi.fn().mockImplementation(() => ({
    open: vi.fn(),
    writeln: vi.fn(),
    write: vi.fn(),
    clear: vi.fn(),
    focus: vi.fn(),
    dispose: vi.fn(),
    loadAddon: vi.fn(),
  })),
}))

vi.mock('@xterm/addon-fit', () => ({
  FitAddon: vi.fn().mockImplementation(() => ({
    fit: vi.fn(),
  })),
}))

vi.mock('@xterm/addon-webgl', () => ({
  WebglAddon: vi.fn(),
}))

vi.mock('@xterm/addon-search', () => ({
  SearchAddon: vi.fn(),
}))

describe('TerminalCore', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('mounts and exposes terminal instance', () => {
    const ref = { current: null as any }
    render(<TerminalCore ref={ref} />)
    expect(ref.current).toBeDefined()
    expect(ref.current.terminal).toBeDefined()
  })

  it('renders terminal container', () => {
    render(<TerminalCore />)
    const container = screen.getByTestId('terminal-container')
    expect(container).toBeInTheDocument()
  })
})