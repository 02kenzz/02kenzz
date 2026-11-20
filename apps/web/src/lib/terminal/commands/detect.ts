import { Command } from '../types'

export const DETECT_COMMANDS: any[] = [
  {
    name: 'yara',
    aliases: ['yara'],
    category: 'detect',
    team: 'blue',
    help: 'Pattern matching scanner',
    template: `YARA 4.3.2
Scanning /home/admin/suspicious.exe...
rule suspicious_behavior
{
    meta:
        description = "Suspicious behavior - possible malware"
        author = "Blue Team"
        date = "2024-01-15"
    strings:
        $cmd1 = "cmd.exe" nocase
        $ps1 = "powershell" nocase
        $enc = "IEX" nocase
        $download = "DownloadString" nocase
    condition:
        2 of them
}
suspicious.exe: matched rule suspicious_behavior
Matches found: 4`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'sigma',
    aliases: ['sigma'],
    category: 'detect',
    team: 'blue',
    help: 'Sigma rule converter and matcher',
    template: `Sigma 2.0
Converting rule: suspicious_powershell_download.yml
Target format: splunk
[search]
index=winevents sourcetype=xmlwineventlog
| search EventCode=4104 ScriptBlockText=*"DownloadString"* OR ScriptBlockText=*"IEX"*
| stats count min(_time) as earliest max(_time) as latest by Computer User ScriptBlockText
| where count > 5
| eval severity="high"`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'snort',
    aliases: ['snort'],
    category: 'detect',
    team: 'blue',
    help: 'Snort IDS/IPS',
    template: `Snort 2.9.20 GRE (Build 230)
Commencing packet processing
    [1:1000001:1] EXPLOIT EternalBlue SMB [{target.ip}] [Classification: Attempted Administrator Privilege Gain] [Priority: 1]
    [1:1000002:1] EXPLOIT SQL Injection Attempt [{target.ip}] [Classification: Web Application Attack] [Priority: 1]
    [1:1000003:1] ATTACK-RESPONSES id check returned root [{target.ip}] [Classification: Successful Administrator Privilege Gain] [Priority: 1]
    [1:1000004:1] POLICY SSH Brute Force Attempt [{target.ip}] [Classification: Attempted Information Leak] [Priority: 2]
Alerts: 4 | Packets: 12,345 | Bytes: 2.1 MB`,
    minArgs: 0,
    maxArgs: 2,
  },
  {
    name: 'suricata',
    aliases: ['suricata', 'suricata-sc'],
    category: 'detect',
    team: 'blue',
    help: 'Suricata rule testing and validation',
    template: `Suricata 6.0.10
Testing rule: alert tcp any any -> $HOME_NET 445 (msg:"ET EXPLOIT Possible EternalBlue"; flow:to_server,established; content:"|FF|SMB|25|"; depth:4; content:"|00 00 00 00|"; distance:0; within:4; threshold:type both, track by_src, count 5, seconds 60; reference:url,blog.talosintelligence.com/2017/05/wannacry.html; classtype:attempted-admin; sid:2024951; rev:3;)
Rule validation: OK
Testing against PCAP: test.pcap
  [1] {timestamp} [1:2024951:3] ET EXPLOIT Possible EternalBlue SMB [{target.ip}] -> 192.168.1.50
  Matches: 1
Rule test passed.`,
    minArgs: 1,
    maxArgs: 2,
  },
]