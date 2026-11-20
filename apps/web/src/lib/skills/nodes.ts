export interface SkillNode {
  id: string
  tree: 'recon' | 'exploit' | 'persist' | 'exfil' | 'monitor' | 'detect' | 'respond' | 'forensics'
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

export const SKILL_NODES: Record<string, SkillNode> = {
  // Red Team - Recon (5 nodes)
  'recon-1': {
    id: 'recon-1',
    tree: 'recon',
    name: 'Network Scanning',
    description: 'Learn to discover hosts and services on a network',
    cost: 1,
    prerequisites: [],
    unlocks: {
      commands: ['nmap', 'masscan'],
      hints: false,
      devices: ['router', 'workstation'],
      cosmetics: ['scanner-badge']
    }
  },
  'recon-2': {
    id: 'recon-2',
    tree: 'recon',
    name: 'Service Enumeration',
    description: 'Enumerate services and versions on target systems',
    cost: 2,
    prerequisites: ['recon-1'],
    unlocks: {
      commands: ['nmap -sV', 'enum4linux'],
      hints: false,
      devices: ['server', 'workstation'],
      cosmetics: ['enum-badge']
    }
  },
  'recon-3': {
    id: 'recon-3',
    tree: 'recon',
    name: 'OSINT Gathering',
    description: 'Open source intelligence gathering techniques',
    cost: 2,
    prerequisites: ['recon-1'],
    unlocks: {
      commands: ['whois', 'dig', 'nslookup'],
      hints: true,
      devices: ['router', 'cloud_vm'],
      cosmetics: ['osint-badge']
    }
  },
  'recon-4': {
    id: 'recon-4',
    tree: 'recon',
    name: 'Vulnerability Scanning',
    description: 'Automated vulnerability assessment',
    cost: 3,
    prerequisites: ['recon-2'],
    unlocks: {
      commands: ['nmap --script vuln', 'searchsploit'],
      hints: true,
      devices: ['server', 'workstation', 'iot_camera'],
      cosmetics: ['vuln-scanner-badge']
    }
  },
  'recon-5': {
    id: 'recon-5',
    tree: 'recon',
    name: 'Passive Reconnaissance',
    description: 'Passive information gathering without touching the target',
    cost: 2,
    prerequisites: ['recon-1', 'recon-3'],
    unlocks: {
      commands: ['whois', 'dig', 'nslookup', 'theharvester'],
      hints: true,
      devices: ['cloud_vm', 'router'],
      cosmetics: ['passive-recon-badge']
    }
  },

  // Red Team - Exploit (5 nodes)
  'exploit-1': {
    id: 'exploit-1',
    tree: 'exploit',
    name: 'Metasploit Basics',
    description: 'Introduction to Metasploit Framework',
    cost: 3,
    prerequisites: ['recon-2'],
    unlocks: {
      commands: ['msfconsole', 'msfvenom'],
      hints: false,
      devices: ['workstation', 'server'],
      cosmetics: ['msf-badge']
    }
  },
  'exploit-2': {
    id: 'exploit-2',
    tree: 'exploit',
    name: 'Web Exploitation',
    description: 'Web application exploitation techniques',
    cost: 3,
    prerequisites: ['exploit-1'],
    unlocks: {
      commands: ['sqlmap', 'searchsploit', 'burp'],
      hints: true,
      devices: ['web', 'cloud_vm'],
      cosmetics: ['web-exploit-badge']
    }
  },
  'exploit-3': {
    id: 'exploit-3',
    tree: 'exploit',
    name: 'Remote Code Execution',
    description: 'Remote code execution vulnerabilities',
    cost: 4,
    prerequisites: ['exploit-1'],
    unlocks: {
      commands: ['msfconsole exploit/windows/smb/ms17_010_eternalblue', 'searchsploit eternalblue'],
      hints: true,
      devices: ['workstation', 'server'],
      cosmetics: ['rce-badge']
    }
  },
  'exploit-4': {
    id: 'exploit-4',
    tree: 'exploit',
    name: 'Client-Side Exploitation',
    description: 'Client-side attacks and social engineering',
    cost: 3,
    prerequisites: ['exploit-1', 'recon-3'],
    unlocks: {
      commands: ['msfconsole exploit/multi/browser', 'msfvenom'],
      hints: true,
      devices: ['workstation'],
      cosmetics: ['client-side-badge']
    }
  },
  'exploit-5': {
    id: 'exploit-5',
    tree: 'exploit',
    name: 'Post-Exploitation',
    description: 'Post-exploitation enumeration and privilege escalation',
    cost: 4,
    prerequisites: ['exploit-3'],
    unlocks: {
      commands: ['meterpreter', 'post/windows/gather/hashdump', 'post/windows/manage/migrate'],
      hints: true,
      devices: ['workstation', 'server'],
      cosmetics: ['post-exploit-badge']
    }
  },

  // Red Team - Persist (4 nodes)
  'persist-1': {
    id: 'persist-1',
    tree: 'persist',
    name: 'Scheduled Tasks',
    description: 'Persistence via scheduled tasks and cron',
    cost: 2,
    prerequisites: ['exploit-1'],
    unlocks: {
      commands: ['schtasks', 'cron'],
      hints: false,
      devices: ['workstation', 'server'],
      cosmetics: ['persist-badge']
    }
  },
  'persist-2': {
    id: 'persist-2',
    tree: 'persist',
    name: 'WMI Persistence',
    description: 'Windows Management Instrumentation persistence',
    cost: 3,
    prerequisites: ['persist-1'],
    unlocks: {
      commands: ['wmic', 'powershell WMI'],
      hints: true,
      devices: ['workstation', 'server'],
      cosmetics: ['wmi-badge']
    }
  },
  'persist-3': {
    id: 'persist-3',
    tree: 'persist',
    name: 'SSH Keys',
    description: 'SSH key-based persistence',
    cost: 2,
    prerequisites: ['persist-1'],
    unlocks: {
      commands: ['ssh-keygen', 'ssh-copy-id', 'authorized_keys'],
      hints: false,
      devices: ['server', 'cloud_vm', 'router'],
      cosmetics: ['ssh-badge']
    }
  },
  'persist-4': {
    id: 'persist-4',
    tree: 'persist',
    name: 'Registry Persistence',
    description: 'Windows registry-based persistence',
    cost: 3,
    prerequisites: ['persist-1', 'exploit-3'],
    unlocks: {
      commands: ['reg add', 'reg delete', 'wmic'],
      hints: true,
      devices: ['workstation', 'server'],
      cosmetics: ['registry-badge']
    }
  },

  // Red Team - Exfil (4 nodes)
  'exfil-1': {
    id: 'exfil-1',
    tree: 'exfil',
    name: 'DNS Tunneling',
    description: 'Data exfiltration via DNS tunneling',
    cost: 3,
    prerequisites: ['persist-2'],
    unlocks: {
      commands: ['dnscat2', 'iodine'],
      hints: true,
      devices: ['server', 'cloud_vm'],
      cosmetics: ['dns-tunnel-badge']
    }
  },
  'exfil-2': {
    id: 'exfil-2',
    tree: 'exfil',
    name: 'HTTPS Exfiltration',
    description: 'Data exfiltration over HTTPS',
    cost: 2,
    prerequisites: ['persist-2'],
    unlocks: {
      commands: ['curl', 'wget', 'powershell Invoke-WebRequest'],
      hints: false,
      devices: ['server', 'cloud_vm', 'workstation'],
      cosmetics: ['https-exfil-badge']
    }
  },
  'exfil-3': {
    id: 'exfil-3',
    tree: 'exfil',
    name: 'Steganography',
    description: 'Hide data in images and files',
    cost: 3,
    prerequisites: ['exfil-1'],
    unlocks: {
      commands: ['steghide', 'outguess', 'zsteg'],
      hints: true,
      devices: ['workstation', 'cloud_vm'],
      cosmetics: ['stego-badge']
    }
  },
  'exfil-4': {
    id: 'exfil-4',
    tree: 'exfil',
    name: 'Cloud Exfiltration',
    description: 'Exfiltration to cloud storage',
    cost: 3,
    prerequisites: ['exfil-2', 'persist-4'],
    unlocks: {
      commands: ['aws s3 cp', 'gsutil cp', 'azcopy'],
      hints: true,
      devices: ['cloud_vm', 'server'],
      cosmetics: ['cloud-exfil-badge']
    }
  },

  // Blue Team - Monitor (4 nodes)
  'monitor-1': {
    id: 'monitor-1',
    tree: 'monitor',
    name: 'SIEM Basics',
    description: 'Security Information and Event Management fundamentals',
    cost: 1,
    prerequisites: [],
    unlocks: {
      commands: ['tail -f /var/log/suricata/eve.json', 'grep'],
      hints: false,
      devices: ['siem', 'server'],
      cosmetics: ['siem-badge']
    }
  },
  'monitor-2': {
    id: 'monitor-2',
    tree: 'monitor',
    name: 'Network Monitoring',
    description: 'Network traffic analysis with Zeek and Suricata',
    cost: 2,
    prerequisites: ['monitor-1'],
    unlocks: {
      commands: ['suricata', 'zeek', 'tcpdump'],
      hints: false,
      devices: ['siem', 'router', 'server'],
      cosmetics: ['net-monitor-badge']
    }
  },
  'monitor-3': {
    id: 'monitor-3',
    tree: 'monitor',
    name: 'Log Aggregation',
    description: 'Centralized log collection and analysis',
    cost: 2,
    prerequisites: ['monitor-1'],
    unlocks: {
      commands: ['journalctl', 'tail -f', 'grep', 'awk'],
      hints: false,
      devices: ['siem', 'server', 'cloud_vm'],
      cosmetics: ['log-badge']
    }
  },
  'monitor-4': {
    id: 'monitor-4',
    tree: 'monitor',
    name: 'Real-time Alerting',
    description: 'Real-time alerting and notification systems',
    cost: 2,
    prerequisites: ['monitor-2'],
    unlocks: {
      commands: ['suricata -T', 'zeek -C', 'alertmanager'],
      hints: true,
      devices: ['siem', 'router', 'server'],
      cosmetics: ['alert-badge']
    }
  },

  // Blue Team - Detect (4 nodes)
  'detect-1': {
    id: 'detect-1',
    tree: 'detect',
    name: 'Signature Detection',
    description: 'Signature-based threat detection with YARA and Sigma',
    cost: 2,
    prerequisites: ['monitor-2'],
    unlocks: {
      commands: ['yara', 'sigma', 'suricata -T'],
      hints: false,
      devices: ['siem', 'server', 'edr'],
      cosmetics: ['signature-badge']
    }
  },
  'detect-2': {
    id: 'detect-2',
    tree: 'detect',
    name: 'Anomaly Detection',
    description: 'Behavioral anomaly detection and machine learning',
    cost: 3,
    prerequisites: ['detect-1'],
    unlocks: {
      commands: ['suricata -T', 'zeek anomaly', 'isolation-forest'],
      hints: true,
      devices: ['siem', 'edr', 'cloud_vm'],
      cosmetics: ['anomaly-badge']
    }
  },
  'detect-3': {
    id: 'detect-3',
    tree: 'detect',
    name: 'EDR Integration',
    description: 'Endpoint Detection and Response integration',
    cost: 3,
    prerequisites: ['detect-1'],
    unlocks: {
      commands: ['crowdstrike', 'sentinelone', 'defender-atp'],
      hints: true,
      devices: ['workstation', 'server', 'edr'],
      cosmetics: ['edr-badge']
    }
  },
  'detect-4': {
    id: 'detect-4',
    tree: 'detect',
    name: 'Threat Hunting',
    description: 'Proactive threat hunting techniques',
    cost: 3,
    prerequisites: ['detect-1', 'detect-2'],
    unlocks: {
      commands: ['yara', 'sigma', 'volatility malfind'],
      hints: true,
      devices: ['siem', 'edr', 'forensics'],
      cosmetics: ['hunt-badge']
    }
  },

  // Blue Team - Respond (4 nodes)
  'respond-1': {
    id: 'respond-1',
    tree: 'respond',
    name: 'Containment',
    description: 'Incident containment and isolation',
    cost: 2,
    prerequisites: ['detect-1'],
    unlocks: {
      commands: ['iptables DROP', 'host isolation', 'network quarantine'],
      hints: false,
      devices: ['router', 'firewall', 'edr'],
      cosmetics: ['contain-badge']
    }
  },
  'respond-2': {
    id: 'respond-2',
    tree: 'respond',
    name: 'Eradication',
    description: 'Malware removal and persistence cleanup',
    cost: 3,
    prerequisites: ['respond-1'],
    unlocks: {
      commands: ['killall', 'pkill', 'systemctl stop', 'malware removal'],
      hints: true,
      devices: ['workstation', 'server', 'edr'],
      cosmetics: ['eradicate-badge']
    }
  },
  'respond-3': {
    id: 'respond-3',
    tree: 'respond',
    name: 'Recovery',
    description: 'System recovery and validation',
    cost: 2,
    prerequisites: ['respond-2'],
    unlocks: {
      commands: ['systemctl restart', 'backup restore', 'validation scripts'],
      hints: false,
      devices: ['server', 'workstation', 'cloud_vm'],
      cosmetics: ['recovery-badge']
    }
  },
  'respond-4': {
    id: 'respond-4',
    tree: 'respond',
    name: 'Post-Incident Analysis',
    description: 'Post-incident review and lessons learned',
    cost: 2,
    prerequisites: ['respond-3'],
    unlocks: {
      commands: ['autopsy', 'volatility', 'report generation'],
      hints: true,
      devices: ['forensics', 'server'],
      cosmetics: ['post-incident-badge']
    }
  },

  // Blue Team - Forensics (4 nodes)
  'forensics-1': {
    id: 'forensics-1',
    tree: 'forensics',
    name: 'Memory Analysis',
    description: 'Volatile memory analysis with Volatility',
    cost: 3,
    prerequisites: ['respond-1'],
    unlocks: {
      commands: ['volatility', 'vol', 'rekall'],
      hints: true,
      devices: ['forensics', 'server', 'workstation'],
      cosmetics: ['memory-badge']
    }
  },
  'forensics-2': {
    id: 'forensics-2',
    tree: 'forensics',
    name: 'Disk Forensics',
    description: 'Disk imaging and file system analysis',
    cost: 3,
    prerequisites: ['forensics-1'],
    unlocks: {
      commands: ['autopsy', 'sleuthkit', 'dd', 'ewfmount'],
      hints: true,
      devices: ['forensics', 'server', 'workstation'],
      cosmetics: ['disk-badge']
    }
  },
  'forensics-3': {
    id: 'forensics-3',
    tree: 'forensics',
    name: 'Malware Analysis',
    description: 'Static and dynamic malware analysis',
    cost: 4,
    prerequisites: ['forensics-1', 'forensics-2'],
    unlocks: {
      commands: ['ghidra', 'ida', 'strings', 'yara', 'capa'],
      hints: true,
      devices: ['forensics', 'server', 'workstation'],
      cosmetics: ['malware-badge']
    }
  },
  'forensics-4': {
    id: 'forensics-4',
    tree: 'forensics',
    name: 'Network Forensics',
    description: 'Network traffic analysis and reconstruction',
    cost: 3,
    prerequisites: ['forensics-1', 'monitor-2'],
    unlocks: {
      commands: ['wireshark', 'tshark', 'zeek', 'networkminer'],
      hints: true,
      devices: ['forensics', 'router', 'server'],
      cosmetics: ['network-forensics-badge']
    }
  },
}