import { Command } from '../types'

export const RESPOND_COMMANDS: any[] = [
  {
    name: 'iptables',
    aliases: ['iptables'],
    category: 'respond',
    team: 'blue',
    help: 'Linux firewall administration',
    template: `Chain INPUT (policy ACCEPT)
target     prot opt source               destination
DROP       tcp  --  192.168.1.100        anywhere            tcp dpt:445
DROP       tcp  --  192.168.1.100        anywhere            tcp dpt:3389
DROP       all  --  10.0.0.0/8           anywhere            /* Block internal scan */

Chain FORWARD (policy ACCEPT)
target     prot opt source               destination

Chain OUTPUT (policy ACCEPT)
target     prot opt source               destination

Blocked attacker 192.168.1.100 on ports 445, 3389`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'systemctl',
    aliases: ['systemctl'],
    category: 'respond',
    team: 'blue',
    help: 'Control systemd services',
    template: `● sshd.service - OpenSSH server daemon
   Loaded: loaded (/usr/lib/systemd/system/sshd.service; enabled; vendor preset: enabled)
   Active: active (running) since {timestamp}; 2h ago
   Main PID: 1234 (sshd)
      Tasks: 1 (limit: 4915)
   Memory: 4.2M
   CGroup: /system.slice/sshd.service
           └─1234 /usr/sbin/sshd -D

● suricata.service - Suricata IDS/IPS
   Loaded: loaded (/etc/systemd/system/suricata.service; enabled; vendor preset: disabled)
   Active: active (running) since {timestamp}; 2d ago
   Main PID: 5678 (suricata)
   Restarting service suricata...`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'kill',
    aliases: ['kill', 'killall', 'pkill'],
    category: 'respond',
    team: 'blue',
    help: 'Terminate processes',
    template: `Killing process 1234 (malicious.exe)...
Process 1234 terminated successfully.
Killing process 5678 (powershell.exe)...
Process 5678 terminated successfully.
2 processes terminated.`,
    minArgs: 1,
    maxArgs: 2,
  },
  {
    name: 'netstat',
    aliases: ['netstat'],
    category: 'respond',
    team: 'blue',
    help: 'Network statistics',
    template: `Active Internet connections (servers and established)
Proto Recv-Q Send-Q Local Address           Foreign Address         State       PID/Program name
tcp        0      0 0.0.0.0:22              0.0.0.0:*               LISTEN      1234/sshd
tcp        0      0 192.168.1.50:22         192.168.1.100:54321    ESTABLISHED 1234/sshd
tcp        0      0 192.168.1.50:445        192.168.1.100:54322    ESTABLISHED 5678/smbd
tcp        0      0 192.168.1.50:445        192.168.1.100:54323    ESTABLISHED 5678/smbd
udp        0      0 0.0.0.0:53              0.0.0.0:*                           1234/systemd-resolve`,
    minArgs: 0,
    maxArgs: 2,
  },
  {
    name: 'ss',
    aliases: ['ss'],
    category: 'respond',
    team: 'blue',
    help: 'Socket statistics (modern netstat replacement)',
    template: `State      Recv-Q Send-Q Local Address:Port   Peer Address:Port  Process
ESTAB      0      0    192.168.1.50:22    192.168.1.100:54321   users:(("sshd",pid=1234,fd=3))
ESTAB      0      0    192.168.1.50:445   192.168.1.100:54322   users:(("smbd",pid=5678,fd=7))
ESTAB      0      0    192.168.1.50:445   192.168.1.100:54323   users:(("smbd",pid=5678,fd=8))
LISTEN     0      0    *:22               *:*                   users:(("sshd",pid=1234,fd=3))
LISTEN     0      0    *:445              *:*                   users:(("smbd",pid=5678,fd=5))`,
    minArgs: 0,
    maxArgs: 2,
  },
]