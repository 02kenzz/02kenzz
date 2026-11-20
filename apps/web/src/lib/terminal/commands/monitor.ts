import { Command } from '../types'

export const MONITOR_COMMANDS: any[] = [
  {
    name: 'tail',
    aliases: ['tail'],
    category: 'monitor',
    team: 'blue',
    help: 'Output the last part of files',
    template: `==> /var/log/suricata/eve.json <==
{"timestamp":"{timestamp}","flow_id":123456789,"in_iface":"eth0","event_type":"alert","src_ip":"192.168.1.100","src_port":54321,"dest_ip":"{target.ip}","dest_port":445,"proto":"TCP","alert":{"action":"allowed","gid":1,"signature_id":2024950,"rev":3,"signature":"ET POLICY SMBv1 Deprecated","category":"Potential Corporate Policy Violation","severity":3}}
{"timestamp":"{timestamp}","flow_id":123456790,"in_iface":"eth0","event_type":"alert","src_ip":"192.168.1.100","src_port":54322,"dest_ip":"{target.ip}","dest_port":445,"proto":"TCP","alert":{"action":"allowed","gid":1,"signature_id":2024951,"rev":3,"signature":"ET EXPLOIT Possible EternalBlue MS17-010","category":"Attempted Administrator Privilege Gain","severity":1}}`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'grep',
    aliases: ['grep'],
    category: 'monitor',
    team: 'blue',
    help: 'Print lines matching a pattern',
    template: `grep "ET EXPLOIT" /var/log/suricata/eve.json
{"timestamp":"{timestamp}","flow_id":123456790,"in_iface":"eth0","event_type":"alert","src_ip":"192.168.1.100","src_port":54322,"dest_ip":"{target.ip}","dest_port":445,"proto":"TCP","alert":{"action":"allowed","gid":1,"signature_id":2024951,"rev":3,"signature":"ET EXPLOIT Possible EternalBlue MS17-010","category":"Attempted Administrator Privilege Gain","severity":1}}
{"timestamp":"{timestamp}","flow_id":123456791,"in_iface":"eth0","event_type":"alert","src_ip":"192.168.1.100","src_port":54323,"dest_ip":"{target.ip}","dest_port":445,"proto":"TCP","alert":{"action":"allowed","gid":1,"signature_id":2024952,"rev":3,"signature":"ET EXPLOIT EternalBlue SMB Echo","category":"Attempted Administrator Privilege Gain","severity":1}}`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'journalctl',
    aliases: ['journalctl'],
    category: 'monitor',
    team: 'blue',
    help: 'Query the systemd journal',
    template: `-- Logs begin at {timestamp}, end at {timestamp}. --
{timestamp} sshd[1234]: Failed password for admin from 192.168.1.100 port 54321 ssh2
{timestamp} sshd[1235]: Failed password for root from 192.168.1.100 port 54322 ssh2
{timestamp} sshd[1236]: Accepted password for admin from 192.168.1.50 port 22 ssh2
{timestamp} sshd[1237]: pam_unix(sshd:session): session opened for user admin by (uid=0)`,
    minArgs: 0,
    maxArgs: 3,
  },
  {
    name: 'suricata',
    aliases: ['suricata'],
    category: 'monitor',
    team: 'blue',
    help: 'Suricata IDS/IPS control and status',
    template: `Suricata 6.0.10
Current mode: IDS
Packets processed: 1,234,567
Alerts generated: 42
Dropped packets: 0
Current rules loaded: 45,321
Last reload: {timestamp}
Uptime: 2d 14h 32m
Rule performance:
  ET EXPLOIT: 15 alerts
  ET POLICY: 8 alerts
  ET SCAN: 12 alerts
  ET MALWARE: 7 alerts`,
    minArgs: 0,
    maxArgs: 2,
  },
  {
    name: 'zeek',
    aliases: ['zeek', 'bro'],
    category: 'monitor',
    team: 'blue',
    help: 'Zeek network security monitor',
    template: `Zeek 5.2.0
Loaded scripts: local, base/protocols/conn, base/protocols/ssl, base/frameworks/notice
Interfaces: eth0
Capturing live traffic...
Conn log: /usr/local/zeek/logs/conn.log
Notice log: /usr/local/zeek/logs/notice.log
Weird log: /usr/local/zeek/logs/weird.log
Current connections: 1,234
Total bytes: 2.3 GB
Rate: 45.2 Mbps`,
    minArgs: 0,
    maxArgs: 2,
  },
  {
    name: 'tcpdump',
    aliases: ['tcpdump'],
    category: 'monitor',
    team: 'blue',
    help: 'Dump traffic on a network',
    template: `tcpdump: verbose output suppressed, use -v[v]... for full protocol decode
listening on eth0, link-type EN10MB (Ethernet), snapshot length 262144 bytes
{timestamp} IP 192.168.1.100.54321 > {target.ip}.445: Flags [S], seq 123456789, win 64240, options [mss 1460,sackOK,TS val 123456789 ecr 0,nop,wscale 7], length 0
{timestamp} IP {target.ip}.445 > 192.168.1.100.54321 > Flags [S.], seq 987654321, ack 123456790, win 65160, options [mss 1460,sackOK,TS val 987654321 ecr 123456789,nop,wscale 7], length 0
{timestamp} IP 192.168.1.100.54321 > {target.ip}.445: Flags [.], ack 1, win 502, length 0
3 packets captured, 3 packets received by filter, 0 packets dropped by kernel`,
    minArgs: 0,
    maxArgs: 4,
  },
]