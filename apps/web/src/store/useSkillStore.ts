import { create } from 'zustand'
import { canUnlock, unlockNode, getAvailableNodes, getTreeProgress, getNodesForTree } from '@/lib/skills/unlock'
import { SKILL_NODES, SkillNode as SkillNodeType } from '@/lib/skills/nodes'

export type SkillTree = 'recon' | 'exploit' | 'persist' | 'exfil' | 'monitor' | 'detect' | 'respond' | 'forensics'

export interface SkillNode {
  id: string
  tree: SkillTree
  name: string
  description: string
  cost: number
  prerequisites: string[]
  unlocks: {
    commands: string[]
    hints: boolean
    devices: string[]
    cosmetics: string[]
  }
}

interface SkillState {
  unlockedNodes: string[]
  skillPointsAvailable: number
  nodes: Record<string, SkillNode>

  unlockNode: (nodeId: string) => void
  addSkillPoints: (amount: number) => void
  spendSkillPoints: (amount: number) => boolean
  setNodes: (nodes: Record<string, SkillNode>) => void
  getAvailableNodes: (tree?: SkillTree) => string[]
  getTreeProgress: (tree: SkillTree) => { unlocked: number; total: number; percentage: number }
}

const INITIAL_NODES: Record<string, SkillNode> = {
  // Red Team
  'recon-1': { id: 'recon-1', tree: 'recon', name: 'Network Scanning', description: 'Unlock nmap and masscan', cost: 1, prerequisites: [], unlocks: { commands: ['nmap', 'masscan'], hints: false, devices: ['router', 'workstation'], cosmetics: ['scanner-badge'] } },
  'recon-2': { id: 'recon-2', tree: 'recon', name: 'Service Enumeration', description: 'Unlock nmap -sV and enum4linux', cost: 2, prerequisites: ['recon-1'], unlocks: { commands: ['nmap -sV', 'enum4linux'], hints: false, devices: ['server', 'workstation'], cosmetics: ['enum-badge'] } },
  'recon-3': { id: 'recon-3', tree: 'recon', name: 'OSINT Gathering', description: 'Unlock whois, dig, theharvester', cost: 2, prerequisites: ['recon-1'], unlocks: { commands: ['whois', 'dig', 'nslookup'], hints: true, devices: ['router', 'cloud_vm'], cosmetics: ['osint-badge'] } },
  'exploit-1': { id: 'exploit-1', tree: 'exploit', name: 'Metasploit Basics', description: 'Unlock msfconsole', cost: 3, prerequisites: ['recon-2'], unlocks: { commands: ['msfconsole', 'msfvenom'], hints: false, devices: ['workstation', 'server'], cosmetics: ['msf-badge'] } },
  'exploit-2': { id: 'exploit-2', tree: 'exploit', name: 'Web Exploitation', description: 'Unlock sqlmap, burp commands', cost: 3, prerequisites: ['exploit-1'], unlocks: { commands: ['sqlmap', 'searchsploit', 'burp'], hints: true, devices: ['web', 'cloud_vm'], cosmetics: ['web-exploit-badge'] } },
  'exploit-3': { id: 'exploit-3', tree: 'exploit', name: 'Remote Code Execution', description: 'Unlock eternalblue, bluekeep', cost: 4, prerequisites: ['exploit-1'], unlocks: { commands: ['msfconsole exploit/windows/smb/ms17_010_eternalblue', 'searchsploit eternalblue'], hints: true, devices: ['workstation', 'server'], cosmetics: ['rce-badge'] } },
  'persist-1': { id: 'persist-1', tree: 'persist', name: 'Scheduled Tasks', description: 'Unlock schtasks, cron', cost: 2, prerequisites: ['exploit-1'], unlocks: { commands: ['schtasks', 'cron'], hints: false, devices: ['workstation', 'server'], cosmetics: ['persist-badge'] } },
  'persist-2': { id: 'persist-2', tree: 'persist', name: 'WMI Persistence', description: 'Unlock wmic, powershell WMI', cost: 3, prerequisites: ['persist-1'], unlocks: { commands: ['wmic', 'powershell WMI'], hints: true, devices: ['workstation', 'server'], cosmetics: ['wmi-badge'] } },
  'persist-3': { id: 'persist-3', tree: 'persist', name: 'SSH Keys', description: 'Unlock ssh-keygen, authorized_keys', cost: 2, prerequisites: ['persist-1'], unlocks: { commands: ['ssh-keygen', 'authorized_keys'], hints: false, devices: ['workstation', 'server'], cosmetics: ['ssh-badge'] } },
  'exfil-1': { id: 'exfil-1', tree: 'exfil', name: 'DNS Tunneling', description: 'Unlock dnscat2, iodine', cost: 3, prerequisites: ['persist-2'], unlocks: { commands: ['dnscat2', 'iodine'], hints: true, devices: ['server', 'cloud_vm'], cosmetics: ['dns-tunnel-badge'] } },
  'exfil-2': { id: 'exfil-2', tree: 'exfil', name: 'HTTPS Exfiltration', description: 'Unlock curl, powershell web requests', cost: 2, prerequisites: ['persist-2'], unlocks: { commands: ['curl', 'wget', 'powershell web requests'], hints: false, devices: ['server', 'cloud_vm', 'workstation'], cosmetics: ['https-exfil-badge'] } },
  'exfil-3': { id: 'exfil-3', tree: 'exfil', name: 'Steganography', description: 'Unlock steghide, outguess', cost: 3, prerequisites: ['exfil-1'], unlocks: { commands: ['steghide', 'outguess', 'zsteg'], hints: true, devices: ['workstation', 'cloud_vm'], cosmetics: ['stego-badge'] } },
  // Blue Team
  'monitor-1': { id: 'monitor-1', tree: 'monitor', name: 'SIEM Basics', description: 'Unlock splunk, elasticsearch queries', cost: 1, prerequisites: [], unlocks: { commands: ['tail -f /var/log/suricata/eve.json', 'grep'], hints: false, devices: ['siem', 'server'], cosmetics: ['siem-badge'] } },
  'monitor-2': { id: 'monitor-2', tree: 'monitor', name: 'Network Monitoring', description: 'Unlock zeek, suricata', cost: 2, prerequisites: ['monitor-1'], unlocks: { commands: ['suricata', 'zeek', 'tcpdump'], hints: false, devices: ['siem', 'router', 'server'], cosmetics: ['net-monitor-badge'] } },
  'monitor-3': { id: 'monitor-3', tree: 'monitor', name: 'Log Aggregation', description: 'Unlock fluentd, logstash', cost: 2, prerequisites: ['monitor-1'], unlocks: { commands: ['journalctl', 'tail -f', 'grep', 'awk'], hints: false, devices: ['siem', 'server', 'cloud_vm'], cosmetics: ['log-badge'] } },
  'detect-1': { id: 'detect-1', tree: 'detect', name: 'Signature Detection', description: 'Unlock sigma, yara rules', cost: 2, prerequisites: ['monitor-2'], unlocks: { commands: ['yara', 'sigma', 'suricata -T'], hints: false, devices: ['siem', 'server', 'edr'], cosmetics: ['signature-badge'] } },
  'detect-2': { id: 'detect-2', tree: 'detect', name: 'Anomaly Detection', description: 'Unlock isolation forest, lstm', cost: 3, prerequisites: ['detect-1'], unlocks: { commands: ['suricata -T', 'zeek anomaly', 'isolation forest'], hints: true, devices: ['siem', 'edr', 'cloud_vm'], cosmetics: ['anomaly-badge'] } },
  'detect-3': { id: 'detect-3', tree: 'detect', name: 'EDR Integration', description: 'Unlock crowdstrike, sentinelone APIs', cost: 3, prerequisites: ['detect-1'], unlocks: { commands: ['crowdstrike', 'sentinelone', 'defender-atp'], hints: true, devices: ['siem', 'edr', 'cloud_vm'], cosmetics: ['edr-badge'] } },
  'respond-1': { id: 'respond-1', tree: 'respond', name: 'Containment', description: 'Unlock firewall block, host isolation', cost: 2, prerequisites: ['detect-1'], unlocks: { commands: ['iptables DROP', 'host isolation', 'network quarantine'], hints: false, devices: ['router', 'firewall', 'edr'], cosmetics: ['containment-badge'] } },
  'respond-2': { id: 'respond-2', tree: 'respond', name: 'Eradication', description: 'Unlock malware removal, persistence cleanup', cost: 3, prerequisites: ['respond-1'], unlocks: { commands: ['killall', 'pkill', 'systemctl stop', 'malware removal'], hints: true, devices: ['workstation', 'server', 'edr'], cosmetics: ['eradication-badge'] } },
  'respond-3': { id: 'respond-3', tree: 'respond', name: 'Recovery', description: 'Unlock backup restore, system rebuild', cost: 2, prerequisites: ['respond-2'], unlocks: { commands: ['systemctl restart', 'backup restore', 'validation scripts'], hints: false, devices: ['server', 'workstation', 'cloud_vm'], cosmetics: ['recovery-badge'] } },
  'forensics-1': { id: 'forensics-1', tree: 'forensics', name: 'Memory Analysis', description: 'Unlock volatility, rekall', cost: 3, prerequisites: ['respond-1'], unlocks: { commands: ['volatility', 'vol', 'rekall'], hints: true, devices: ['forensics', 'server', 'workstation'], cosmetics: ['memory-badge'] } },
  'forensics-2': { id: 'forensics-2', tree: 'forensics', name: 'Disk Forensics', description: 'Unlock autopsy, sleuthkit', cost: 3, prerequisites: ['forensics-1'], unlocks: { commands: ['autopsy', 'sleuthkit', 'dd', 'ewfmount'], hints: true, devices: ['forensics', 'server', 'workstation'], cosmetics: ['disk-badge'] } },
  'forensics-3': { id: 'forensics-3', tree: 'forensics', name: 'Malware Analysis', description: 'Unlock ghidra, ida pro, strings', cost: 4, prerequisites: ['forensics-1'], unlocks: { commands: ['ghidra', 'ida pro', 'strings', 'yara', 'capa'], hints: true, devices: ['forensics', 'server', 'workstation'], cosmetics: ['malware-badge'] } },
}

// Helper functions that use the store
const getAvailableNodesHelper = (tree?: SkillTree): string[] => {
  const state = useSkillStore.getState()
  const nodes = Object.values(state.nodes) as SkillNode[]
  return nodes.filter((n: SkillNode) => (!tree || n.tree === tree) && !state.unlockedNodes.includes(n.id) && n.prerequisites.every((p: string) => state.unlockedNodes.includes(p)) && state.skillPointsAvailable >= n.cost)
    .map((n: SkillNode) => n.id)
}

const getTreeProgressHelper = (tree: SkillTree): { unlocked: number; total: number; percentage: number } => {
  const state = useSkillStore.getState()
  const nodes = Object.values(state.nodes) as SkillNode[]
  const treeNodes = nodes.filter((n: SkillNode) => n.tree === tree)
  const total = treeNodes.length
  const unlocked = treeNodes.filter((n: SkillNode) => state.unlockedNodes.includes(n.id)).length
  return {
    unlocked,
    total,
    percentage: total > 0 ? Math.round((unlocked / total) * 100) : 0
  }
}

export const useSkillStore = create<SkillState>()((set, get) => ({
  unlockedNodes: [],
  skillPointsAvailable: 0,
  nodes: INITIAL_NODES,

  unlockNode: (nodeId: string) => set((state) => {
    const node = state.nodes[nodeId]
    if (!node || state.unlockedNodes.includes(nodeId)) return state

    // Check skill points
    if (state.skillPointsAvailable < node.cost) return state

    // Check prerequisites
    const prereqsMet = node.prerequisites.every((p: string) => state.unlockedNodes.includes(p))
    if (!prereqsMet) return state

    // Unlock the node
    const newUnlockedNodes = [...state.unlockedNodes, nodeId]
    const newSkillPoints = state.skillPointsAvailable - node.cost

    return {
      unlockedNodes: newUnlockedNodes,
      skillPointsAvailable: newSkillPoints,
      nodes: {
        ...state.nodes,
        [nodeId]: { ...state.nodes[nodeId], unlocked: true }
      }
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

  getAvailableNodes: (tree?: SkillTree): string[] => {
    const state = useSkillStore.getState()
    const nodes = Object.values(state.nodes) as SkillNode[]
    return nodes.filter((n: SkillNode) => (!tree || n.tree === tree) && !state.unlockedNodes.includes(n.id) && n.prerequisites.every((p: string) => state.unlockedNodes.includes(p)) && state.skillPointsAvailable >= n.cost)
      .map((n: SkillNode) => n.id)
  },

  getTreeProgress: (tree: SkillTree): { unlocked: number; total: number; percentage: number } => {
    const state = useSkillStore.getState()
    const nodes = Object.values(state.nodes) as SkillNode[]
    const treeNodes = nodes.filter((n: SkillNode) => n.tree === tree)
    const total = treeNodes.length
    const unlocked = treeNodes.filter((n: SkillNode) => state.unlockedNodes.includes(n.id)).length
    return {
      unlocked,
      total,
      percentage: total > 0 ? Math.round((unlocked / total) * 100) : 0
    }
  }
}))