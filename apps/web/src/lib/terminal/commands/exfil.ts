import { Command } from '../types'

export const EXFIL_COMMANDS: any[] = [
  {
    name: 'curl',
    aliases: ['curl'],
    category: 'exfil',
    team: 'red',
    help: 'Transfer data from or to a server',
    template: `  % Total    % Received % Xferd  Average Speed   Time    Time     Time  Current
                                 Dload  Upload   Total   Spent    Left  Speed
100  1024k  100  1024k    0     0  12.3M      0 --:--:-- --:--:-- --:--:-- 12.3M
Data exfiltrated to http://{device.ip}:8000/exfil
{
  "system": "Windows 10 Pro",
  "user": "admin",
  "files": ["passwords.txt", "secrets.json", "keys.pem"]
}`,
    minArgs: 1,
    maxArgs: 4,
  },
  {
    name: 'wget',
    aliases: ['wget'],
    category: 'exfil',
    team: 'red',
    help: 'Non-interactive network downloader',
    template: `--2024-01-15 10:30:00--  http://{device.ip}:8000/data.txt
Resolving {device.ip}... {device.ip}
Connecting to {device.ip}:8000... connected.
HTTP request sent, awaiting response... 200 OK
Length: 10240 (10K) [text/plain]
Saving to: 'data.txt'

data.txt          100%[===================>]  10.00K  --.-KB/s    in 0.01s

2024-01-15 10:30:01 (1.2 MB/s) - 'data.txt' saved [10240/10240]`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'scp',
    aliases: ['scp'],
    category: 'exfil',
    team: 'red',
    help: 'Secure copy (remote file copy)',
    template: `admin@{target.ip}'s password:
passwords.txt                        100%  1024    12.3KB/s   00:00
secrets.json                         100%  2048    15.2KB/s   00:00
keys/id_rsa                          100%  3272    18.1KB/s   00:00
3 files copied, 6.2 MB/s`,
    minArgs: 2,
    maxArgs: 3,
  },
  {
    name: 'nc',
    aliases: ['nc', 'netcat'],
    category: 'exfil',
    team: 'red',
    help: 'Netcat - TCP/IP swiss army knife',
    template: `listening on [any] 4444 ...
connect to [{target.ip}] from {target.ip} 54321
cat /etc/passwd
root:x:0:0:root:/root:/bin/bash
daemon:x:1:1:daemon:/usr/sbin:/usr/sbin/nologin
admin:x:1000:1000:admin:/home/admin:/bin/bash
Data received: 2.3 KB`,
    minArgs: 1,
    maxArgs: 3,
  },
  {
    name: 'dnscat2',
    aliases: ['dnscat2'],
    category: 'exfil',
    team: 'red',
    help: 'DNS tunnel for command and control',
    template: `dnscat2 v0.07
New session established: {target.ip}
Session ID: 1
Type: DNS TXT
Encoder: hex
dnscat2> download /etc/passwd
Downloading /etc/passwd (2.1 KB)...
File saved to /tmp/passwd.{target.ip}
dnscat2> upload payload.exe C:\Windows\Temp\payload.exe
Uploading payload.exe (245 KB)...
File uploaded successfully
dnscat2> shell
Microsoft Windows [Version 10.0.19045]
(c) Microsoft Corporation. All rights reserved.
C:\Users\admin> `,
    minArgs: 1,
    maxArgs: 2,
  },
]