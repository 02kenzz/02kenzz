import { create } from 'zustand'

type SkillTree = 'recon' | 'exploit' | 'persist' | 'exfil' | 'monitor' | 'detect' | 'respond' | 'forensics'

interface SkillNode {
  id: string
  tree: SkillTree
  name: string
  description: string
  cost: number
  prerequisites: string[]
  unlocked: boolean
}

interface SkillState {
  unlockedNodes: string[]
  skillPointsAvailable: number
  nodes: Record<string, SkillNode>

  unlockNode: (nodeId: string) => void
  addSkillPoints: (amount: number) => void
  spendSkillPoints: (amount: number) => boolean
  setNodes: (nodes: Record<string, SkillNode>) => void
}

const INITIAL_NODES: Record<string, SkillNode> = {
  // Red Team
  'recon-1': { id: 'recon-1', tree: 'recon', name: 'Network Scanning', description: 'Unlock nmap and masscan', cost: 1, prerequisites: [], unlocked: false },
  'recon-2': { id: 'recon-2', tree: 'recon', name: 'Service Enumeration', description: 'Unlock nmap -sV and enum4linux', cost: 2, prerequisites: ['recon-1'], unlocked: false },
  'recon-3': { id: 'recon-3', tree: 'recon', name: 'OSINT Gathering', description: 'Unlock whois, dig, theharvester', cost: 2, prerequisites: ['recon-1'], unlocked: false },
  'exploit-1': { id: 'exploit-1', tree: 'exploit', name: 'Metasploit Basics', description: 'Unlock msfconsole', cost: 3, prerequisites: ['recon-2'], unlocked: false },
  'exploit-2': { id: 'exploit-2', tree: 'exploit', name: 'Web Exploitation', description: 'Unlock sqlmap, burp commands', cost: 3, prerequisites: ['exploit-1'], unlocked: false },
  'exploit-3': { id: 'exploit-3', tree: 'exploit', name: 'Remote Code Execution', description: 'Unlock eternalblue, bluekeep', cost: 4, prerequisites: ['exploit-1'], unlocked: false },
  'persist-1': { id: 'persist-1', tree: 'persist', name: 'Scheduled Tasks', description: 'Unlock schtasks, cron', cost: 2, prerequisites: ['exploit-1'], unlocked: false },
  'persist-2': { id: 'persist-2', tree: 'persist', name: 'WMI Persistence', description: 'Unlock wmic, powershell WMI', cost: 3, prerequisites: ['persist-1'], unlocked: false },
  'persist-3': { id: 'persist-3', tree: 'persist', name: 'SSH Keys', description: 'Unlock ssh-keygen, authorized_keys', cost: 2, prerequisites: ['persist-1'], unlocked: false },
  'exfil-1': { id: 'exfil-1', tree: 'exfil', name: 'DNS Tunneling', description: 'Unlock dnscat2, iodine', cost: 3, prerequisites: ['persist-2'], unlocked: false },
  'exfil-2': { id: 'exfil-2', tree: 'exfil', name: 'HTTPS Exfiltration', description: 'Unlock curl, powershell web requests', cost: 2, prerequisites: ['persist-2'], unlocked: false },
  'exfil-3': { id: 'exfil-3', tree: 'exfil', name: 'Steganography', description: 'Unlock steghide, outguess', cost: 3, prerequisites: ['exfil-1'], unlocked: false },
  // Blue Team
  'monitor-1': { id: 'monitor-1', tree: 'monitor', name: 'SIEM Basics', description: 'Unlock splunk, elasticsearch queries', cost: 1, prerequisites: [], unlocked: false },
  'monitor-2': { id: 'monitor-2', tree: 'monitor', name: 'Network Monitoring', description: 'Unlock zeek, suricata', cost: 2, prerequisites: ['monitor-1'], unlocked: false },
  'monitor-3': { id: 'monitor-3', tree: 'monitor', name: 'Log Aggregation', description: 'Unlock fluentd, logstash', cost: 2, prerequisites: ['monitor-1'], unlocked: false },
  'detect-1': { id: 'detect-1', tree: 'detect', name: 'Signature Detection', description: 'Unlock sigma, yara rules', cost: 2, prerequisites: ['monitor-2'], unlocked: false },
  'detect-2': { id: 'detect-2', tree: 'detect', name: 'Anomaly Detection', description: 'Unlock isolation forest, lstm', cost: 3, prerequisites: ['detect-1'], unlocked: false },
  'detect-3': { id: 'detect-3', tree: 'detect', name: 'EDR Integration', description: 'Unlock crowdstrike, sentinelone APIs', cost: 3, prerequisites: ['detect-1'], unlocked: false },
  'respond-1': { id: 'respond-1', tree: 'respond', name: 'Containment', description: 'Unlock firewall block, host isolation', cost: 2, prerequisites: ['detect-1'], unlocked: false },
  'respond-2': { id: 'respond-2', tree: 'respond', name: 'Eradication', description: 'Unlock malware removal, persistence cleanup', cost: 3, prerequisites: ['respond-1'], unlocked: false },
  'respond-3': { id: 'respond-3', tree: 'respond', name: 'Recovery', description: 'Unlock backup restore, system rebuild', cost: 2, prerequisites: ['respond-2'], unlocked: false },
  'forensics-1': { id: 'forensics-1', tree: 'forensics', name: 'Memory Analysis', description: 'Unlock volatility, rekall', cost: 3, prerequisites: ['respond-1'], unlocked: false },
  'forensics-2': { id: 'forensics-2', tree: 'forensics', name: 'Disk Forensics', description: 'Unlock autopsy, sleuthkit', cost: 3, prerequisites: ['forensics-1'], unlocked: false },
  'forensics-3': { id: 'forensics-3', tree: 'forensics', name: 'Malware Analysis', description: 'Unlock ghidra, ida pro, strings', cost: 4, prerequisites: ['forensics-1'], unlocked: false },
}

export const useSkillStore = create<SkillState>((set) => ({
  unlockedNodes: [],
  skillPointsAvailable: 0,
  nodes: INITIAL_NODES,

  unlockNode: (nodeId) => set((state) => {
    const node = state.nodes[nodeId]
    if (!node || node.unlocked) return state
    if (state.skillPointsAvailable < node.cost) return state
    const prereqsMet = node.prerequisites.every(p => state.unlockedNodes.includes(p))
    if (!prereqsMet) return state
    return {
      unlockedNodes: [...state.unlockedNodes, nodeId],
      skillPointsAvailable: state.skillPointsAvailable - node.cost,
      nodes: { ...state.nodes, [nodeId]: { ...node, unlocked: true } }
    }
  }),
  addSkillPoints: (amount) => set((state) => ({ skillPointsAvailable: state.skillPointsAvailable + amount })),
  spendSkillPoints: (amount) => {
    const state = useSkillStore.getState()
    if (state.skillPointsAvailable >= amount) {
      set({ skillPointsAvailable: state.skillPointsAvailable - amount })
      return true
    }
    return false
  },
  setNodes: (nodes) => set({ nodes }),
}))