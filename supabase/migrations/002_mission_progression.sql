-- Mission progression columns
alter table public.progress
add column if not exists xp_earned integer default 0,
add column if not exists level_at_complete integer,
add column if not exists skill_points_earned integer default 0,
add column if not exists completed_at timestamptz;

-- Add index for mission completion queries
create index if not exists idx_progress_user_completed on public.progress(user_id, completed);

-- Add skill_points column to profiles if not exists
alter table public.profiles
add column if not exists skill_points integer default 0;

-- Add skill tree nodes table for tracking unlocks
create table if not exists public.skills (
  id uuid default uuid_generate_v4() primary key,
  user_id uuid references public.profiles(id) on delete cascade not null,
  tree text not null check (tree in ('recon', 'exploit', 'persist', 'exfil', 'monitor', 'detect', 'respond', 'forensics')),
  node_id text not null,
  unlocked_at timestamptz default now(),
  unique (user_id, tree, node_id)
);

-- Add index for skill tree queries
create index if not exists idx_skills_user_tree on public.skills(user_id, tree);

-- Add xp_reward and seed_hmac to missions if not exists
alter table public.missions
add column if not exists xp_reward integer default 100,
add column if not exists seed_hmac text;

-- Add skill_points column to progress for mission completion
alter table public.progress
add column if not exists skill_points_earned integer default 0;

-- Create skill nodes reference table
create table if not exists public.skill_nodes (
  id text primary key,
  tree text not null check (tree in ('recon', 'exploit', 'persist', 'exfil', 'monitor', 'detect', 'respond', 'forensics')),
  name text not null,
  description text,
  cost integer not null default 1,
  prerequisites text[] default '{}',
  unlocks_commands text[] default '{}',
  unlocks_hints boolean default false,
  unlocks_devices text[] default '{}',
  unlocks_cosmetics text[] default '{}'
);

-- Insert default skill nodes
insert into public.skill_nodes (id, tree, name, description, cost, prerequisites, unlocks_commands, unlocks_hints, unlocks_devices, unlocks_cosmetics) values
-- Red Team - Recon
('recon-1', 'recon', 'Network Scanning', 'Unlock nmap and masscan', 1, '{}', '["nmap", "masscan"]', false, '{}', '{}'),
('recon-2', 'recon', 'Service Enumeration', 'Unlock nmap -sV and enum4linux', 2, '["recon-1"]', '["nmap -sV", "enum4linux"]', false, '{}', '{}'),
('recon-3', 'recon', 'OSINT Gathering', 'Unlock whois, dig, nslookup', 2, '["recon-1"]', '["whois", "dig", "nslookup"]', false, '{}', '{}'),

-- Red Team - Exploit
('exploit-1', 'exploit', 'Metasploit Basics', 'Unlock msfconsole', 3, '["recon-2"]', '["msfconsole"]', false, '{}', '{}'),
('exploit-2', 'exploit', 'Web Exploitation', 'Unlock sqlmap, burp commands', 3, '["exploit-1"]', '["sqlmap", "searchsploit"]', false, '{}', '{}'),
('exploit-3', 'exploit', 'Remote Code Execution', 'Unlock eternalblue, bluekeep', 4, '["exploit-1"]', '["msfconsole exploit/windows/smb/ms17_010_eternalblue"]', false, '{}', '{}'),

-- Red Team - Persist
('persist-1', 'persist', 'Scheduled Tasks', 'Unlock schtasks, cron', 2, '["exploit-1"]', '["schtasks", "cron"]', false, '{}', '{}'),
('persist-2', 'persist', 'WMI Persistence', 'Unlock wmic, powershell WMI', 3, '["persist-1"]', '["wmic", "reg"]', false, '{}', '{}'),
('persist-3', 'persist', 'SSH Keys', 'Unlock ssh-keygen, authorized_keys', 2, '["persist-1"]', '["ssh-keygen"]', false, '{}', '{}'),

-- Red Team - Exfil
('exfil-1', 'exfil', 'DNS Tunneling', 'Unlock dnscat2, iodine', 3, '["persist-2"]', '["dnscat2"]', false, '{}', '{}'),
('exfil-2', 'exfil', 'HTTPS Exfiltration', 'Unlock curl, powershell web requests', 2, '["persist-2"]', '["curl", "wget"]', false, '{}', '{}'),
('exfil-3', 'exfil', 'Steganography', 'Unlock steghide, outguess', 3, '["exfil-1"]', '["steghide", "outguess"]', false, '{}', '{}'),

-- Blue Team - Monitor
('monitor-1', 'monitor', 'SIEM Basics', 'Unlock splunk, elasticsearch queries', 1, '{}', '["tail", "grep", "journalctl"]', false, '{}', '{}'),
('monitor-2', 'monitor', 'Network Monitoring', 'Unlock zeek, suricata', 2, '["monitor-1"]', '["suricata", "zeek"]', false, '{}', '{}'),
('monitor-3', 'monitor', 'Log Aggregation', 'Unlock fluentd, logstash', 2, '["monitor-1"]', '["journalctl", "tcpdump"]', false, '{}', '{}'),

-- Blue Team - Detect
('detect-1', 'detect', 'Signature Detection', 'Unlock sigma, yara rules', 2, '["monitor-2"]', '["yara", "sigma"]', false, '{}', '{}'),
('detect-2', 'detect', 'Anomaly Detection', 'Unlock isolation forest, lstm', 3, '["detect-1"]', '["suricata -T"]', false, '{}', '{}'),
('detect-3', 'detect', 'EDR Integration', 'Unlock crowdstrike, sentinelone APIs', 3, '["detect-1"]', '["systemctl status edr"]', false, '{}', '{}'),

-- Blue Team - Respond
('respond-1', 'respond', 'Containment', 'Unlock firewall block, host isolation', 2, '["detect-1"]', '["iptables DROP"]', false, '{}', '{}'),
('respond-2', 'respond', 'Eradication', 'Unlock malware removal, persistence cleanup', 3, '["respond-1"]', '["killall", "systemctl stop"]', false, '{}', '{}'),
('respond-3', 'respond', 'Recovery', 'Unlock backup restore, system rebuild', 2, '["respond-2"]', '["systemctl restart"]', false, '{}', '{}'),

-- Blue Team - Forensics
('forensics-1', 'forensics', 'Memory Analysis', 'Unlock volatility, rekall', 3, '["respond-1"]', '["volatility", "strings"]', false, '{}', '{}'),
('forensics-2', 'forensics', 'Disk Forensics', 'Unlock autopsy, sleuthkit', 3, '["forensics-1"]', '["autopsy", "dd"]', false, '{}', '{}'),
('forensics-3', 'forensics', 'Malware Analysis', 'Unlock ghidra, ida pro, strings', 4, '["forensics-1"]', '["volatility malfind", "ghidra"]', false, '{}', '{}')
on conflict (id) do nothing;