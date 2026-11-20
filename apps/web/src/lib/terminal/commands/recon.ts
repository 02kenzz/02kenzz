import { Command } from '../types'

export const RECON_COMMANDS: Command[] = [
  {
    name: 'nmap',
    aliases: ['nmap'],
    category: 'recon',
    team: 'red',
    help: 'Network exploration tool and security/port scanner',
    template: `Starting Nmap 7.94 at {timestamp}
Nmap scan report for {target.hostname} ({target.ip})
Host is up (0.001s latency).
PORT     STATE SERVICE
{openPorts.map(p => \`\${p}/tcp open\`).join('\n')}

Nmap done: 1 IP address scanned in {duration}s`,
    minArgs: 1,
    maxArgs: 5,
  },
  {
    name: 'masscan',
    aliases: ['masscan'],
    category: 'recon',
    team: 'red',
    help: 'Fast port scanner',
    template: `Starting masscan 1.3.2 at {timestamp}
Initiating SYN Stealth Scan
Scanning {target.ip} [5 ports]
Discovered open port 445/tcp on {target.ip}
Discovered open port 3389/tcp on {target.ip}
Discovered open port 135/tcp on {target.ip}
rate:  1000.00 kpps`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'dig',
    aliases: ['dig'],
    category: 'recon',
    team: 'both',
    help: 'DNS lookup utility',
    template: `; <<>> DiG 9.18.12 <<>> {args[0]}
;; global options: +cmd
;; Got answer:
;; ->>HEADER<<- opcode: QUERY, status: NOERROR, id: 12345
;; flags: qr rd ra; QUERY: 1, ANSWER: 1, AUTHORITY: 0, ADDITIONAL: 1

;; QUESTION SECTION:
;{args[0]}.			IN	A

;; ANSWER SECTION:
{args[0]}.		300	IN	A	{target.ip}

;; Query time: 12 msec
;; SERVER: 8.8.8.8#53(8.8.8.8)
;; WHEN: {timestamp}
;; MSG SIZE  rcvd: 56`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'whois',
    aliases: ['whois'],
    category: 'recon',
    team: 'both',
    help: 'WHOIS domain/IP lookup',
    template: `WHOIS lookup for {args[0]}
Domain Name: {args[0]}
Registry Domain ID: 123456789_DOMAIN_COM-VRSN
Registrar WHOIS Server: whois.example.com
Registrar URL: http://www.example.com
Updated Date: 2024-01-15T10:30:00Z
Creation Date: 2020-01-15T10:30:00Z
Registry Expiry Date: 2025-01-15T10:30:00Z
Registrar: Example Registrar, Inc.
Registrar IANA ID: 123
Domain Status: clientTransferProhibited
Name Server: NS1.EXAMPLE.COM
Name Server: NS2.EXAMPLE.COM
DNSSEC: unsigned`,
    minArgs: 1,
    maxArgs: 1,
  },
  {
    name: 'nslookup',
    aliases: ['nslookup'],
    category: 'recon',
    team: 'both',
    help: 'Query Internet name servers interactively',
    template: `Server:		8.8.8.8
Address:	8.8.8.8#53

Non-authoritative answer:
Name:	{args[0]}
Address: {target.ip}`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'enum4linux',
    aliases: ['enum4linux'],
    category: 'recon',
    team: 'red',
    help: 'Enumerate information from Windows/Samba systems',
    template: `Starting enum4linux v0.9.1 at {timestamp}
 ==========================
|    Target Information    |
 ==========================
Target: {target.ip}
RID Range: 500-550,1000-1050
Username: ''
Password: ''
Known Usernames: administrator, guest, krbtgt, domain admins, root, bin, none

 =========================================
|    Enumerating Workgroup/Domain on {target.ip}    |
 =========================================
[+] Got domain/workgroup name: CORP

 ========================================
|    Session Check on {target.ip}    |
 ========================================
[+] Server {target.ip} allows sessions using username '', password ''

 =========================================
|    Getting domain SID for {target.ip}    |
 =========================================
Domain SID: S-1-5-21-1234567890-1234567890-1234567890`,
    minArgs: 1,
    maxArgs: 2,
  },
]