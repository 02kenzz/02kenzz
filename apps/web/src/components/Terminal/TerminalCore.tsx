import { useEffect, useRef, useImperativeHandle, forwardRef } from 'react'
import { Terminal } from 'xterm'
import { FitAddon } from '@xterm/addon-fit'
import { WebglAddon } from '@xterm/addon-webgl'
import { SearchAddon } from '@xterm/addon-search'

interface TerminalCoreRef {
  terminal: Terminal | null
  write: (text: string) => void
  writeln: (text: string) => void
  clear: () => void
  focus: () => void
}

interface TerminalCoreProps extends React.HTMLAttributes<HTMLDivElement> {
  ref?: React.Ref<TerminalCoreRef>
}

export const TerminalCore = forwardRef<TerminalCoreRef, TerminalCoreProps>((props, ref) => {
  const terminalRef = useRef<HTMLDivElement>(null)
  const terminal = useRef<Terminal | null>(null)
  const fitAddon = useRef<FitAddon | null>(null)
  const webglAddon = useRef<WebglAddon | null>(null)
  const searchAddon = useRef<SearchAddon | null>(null)

  useImperativeHandle(ref, () => ({
    terminal: terminal.current,
    write: (text: string) => terminal.current?.write(text),
    writeln: (text: string) => terminal.current?.writeln(text),
    clear: () => terminal.current?.clear(),
    focus: () => terminal.current?.focus(),
  }))

  useEffect(() => {
    if (!terminalRef.current) return

    const term = new Terminal({
      cursorBlink: true,
      fontFamily: 'monospace',
      fontSize: 14,
      lineHeight: 1.2,
      theme: {
        background: '#0a0a0f',
        foreground: '#00ff88',
        cursor: '#00ff88',
      },
      convertEol: true,
      scrollback: 1000,
    })

    fitAddon.current = new FitAddon()
    webglAddon.current = new WebglAddon()
    searchAddon.current = new SearchAddon()

    term.loadAddon(fitAddon.current)
    term.loadAddon(webglAddon.current)
    term.loadAddon(searchAddon.current)

    term.open(terminalRef.current!)
    fitAddon.current.fit()

    terminal.current = term

    // Write welcome message
    term.writeln('\x1b[1;32mCyberSec FPS Terminal\x1b[0m')
    term.writeln('Type \x1b[33mhelp\x1b[0m for available commands\r\n')

    return () => {
      term.dispose()
      terminal.current = null
    }
  }, [])

  useEffect(() => {
    if (fitAddon.current && terminalRef.current) {
      fitAddon.current.fit()
    }
  }, [props.style?.width, props.style?.height])

  return <div ref={terminalRef} data-testid="terminal-container" {...props} />
})

TerminalCore.displayName = 'TerminalCore'