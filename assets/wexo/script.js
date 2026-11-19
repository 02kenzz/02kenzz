// Beat sheet (128 BPM = 0.46875s per beat, 8 beats per bar = 3.75s per bar)
// 0.00   Spark appears
// 0.47   Spark pulses
// 0.94   Line stretches
// 1.41   Label fades in
// 1.88   Flood expands (carry to scene 2)
// 2.34   Kicker reveals
// 2.81   Name chars slam (1/16 per char = 0.029s each)
// 3.75   Tagline fades
// 4.22   Dot detaches & grows
// 4.69   Word 1 "DIAGNOSE" (2 beats)
// 5.63   Word 2 "MONITOR" (2 beats)
// 6.56   Word 3 "OPTIMIZE" (2 beats + handwritten draw)
// 8.44   Particle flow starts
// 11.25  Product micro-moment
// 11.72  Toggle 1
// 12.19  Toggle 2
// 12.66  Toggle 3
// 13.13  Button press
// 13.60  Progress fills
// 14.06  Toast + Done
// 14.53  Ring pulse (carry to end)
// 15.47  Logo + tagline
// 16.41  URL types
// 17.34  Hold

const VIDEO = { w: 1920, h: 1080, duration: 17.5, fps: 60 };
window.VIDEO = VIDEO;

const BPM = 128;
const BEAT = 60 / BPM; // 0.46875s
const BAR = BEAT * 8;  // 3.75s

function spring(t, w = 14, z = 0.82) {
  if (t <= 0) return 0;
  if (z >= 1) return 1 - Math.exp(-w * t) * (1 + w * t);
  const wd = w * Math.sqrt(1 - z * z);
  return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + (z * w / wd) * Math.sin(wd * t));
}
const track = (v0, keys) => t => { let v = v0, p = v0; for (const [tk, val, w, z] of keys) { v += (val - p) * spring(t - tk, w, z); p = val; } return v; };
const kf = keys => t => { if (t <= keys[0][0]) return keys[0][1]; for (let i = 1; i < keys.length; i++) { const [a, va] = keys[i - 1], [b, vb, e = ease] = keys[i]; if (t <= b) return lerp(va, vb, e((t - a) / (b - a))); } return keys[keys.length - 1][1]; };
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const ease = x => (x = clamp(x), x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
const lerp = (a, b, k) => a + (b - a) * k;
const seg = (t, a, b) => clamp((t - a) / (b - a));
const rng = s => () => (s = (s + 0x6D2B79F5) | 0, s = Math.imul(s ^ (s >>> 15), 1 | s), s ^= s + Math.imul(s ^ (s >>> 7), 61 | s), ((s ^ (s >>> 14)) >>> 0) / 4294967296);

// Seeded random for grain, particles
const rand = rng(0x5745584F);

// Scene timings
const SCENES = [
  { id: 1, start: 0.00, end: 2.34, name: 'SPARK', category: 'SPARK OPEN' },
  { id: 2, start: 2.34, end: 4.69, name: 'BRAND', category: 'BRAND SLAM' },
  { id: 3, start: 4.69, end: 8.44, name: 'KINETIC', category: 'KINETIC TYPE' },
  { id: 4, start: 8.44, end: 11.25, name: 'SIGNATURE', category: 'PARTICLES' },
  { id: 5, start: 11.25, end: 14.53, name: 'PRODUCT', category: 'PRODUCT UI' },
  { id: 6, start: 14.53, end: 15.47, name: 'BRIDGE', category: 'MORPH' },
  { id: 7, start: 15.47, end: 17.50, name: 'END', category: 'END CARD' },
];

// Pre-bake particle simulation
const PARTICLE_COUNT = 800;
const particles = [];
for (let i = 0; i < PARTICLE_COUNT; i++) {
  const angle = rand() * Math.PI * 2;
  const radius = 50 + rand() * 400;
  const speed = 0.5 + rand() * 1.5;
  const size = 1 + rand() * 3;
  const hue = rand() > 0.5 ? 15 : 220; // orange or blue
  const saturation = 80 + rand() * 20;
  const lightness = 40 + rand() * 40;
  particles.push({
    x: 960 + Math.cos(angle) * radius,
    y: 540 + Math.sin(angle) * radius,
    vx: Math.cos(angle) * speed,
    vy: Math.sin(angle) * speed,
    targetX: 960,
    targetY: 540,
    size,
    color: `hsl(${hue}, ${saturation}%, ${lightness}%)`,
    phase: rand() * Math.PI * 2,
    life: 1,
  });
}
const PARTICLE_FRAMES = Math.ceil(VIDEO.duration * 240);
const particleHistory = new Array(PARTICLE_FRAMES);
for (let f = 0; f < PARTICLE_FRAMES; f++) {
  const t = f / 240;
  const frame = particles.map(p => {
    const prog = Math.min(1, (t - 8.44) / 3.0); // 8.44 to 11.44
    const easeProg = prog < 0.5 ? 2 * prog * prog : 1 - Math.pow(-2 * prog + 2, 2) / 2;
    const currX = p.x + (p.targetX - p.x) * easeProg + Math.sin(t * 3 + p.phase) * 30 * (1 - easeProg);
    const currY = p.y + (p.targetY - p.y) * easeProg + Math.cos(t * 2.5 + p.phase) * 20 * (1 - easeProg);
    const currSize = p.size * (1 - easeProg * 0.5);
    const currAlpha = 1 - easeProg * 0.3;
    return { x: currX, y: currY, size: currSize, color: p.color, alpha: currAlpha };
  });
  particleHistory[f] = frame;
}

function getParticles(t) {
  const idx = Math.min(PARTICLE_FRAMES - 1, Math.floor(t * 240));
  return particleHistory[idx];
}

// Camera for scene 4
const cam4 = track(
  { x: 0, y: 0, scale: 1, rot: 0 },
  [
    [8.44, { x: 0, y: 0, scale: 1, rot: 0 }, 8, 0.9],
    [9.5, { x: 20, y: -15, scale: 1.15, rot: 0.05 }, 6, 0.85],
    [11.25, { x: -10, y: 10, scale: 0.9, rot: -0.03 }, 10, 0.9],
  ]
);

function seek(t) {
  t = t % VIDEO.duration;
  if (t < 0) t += VIDEO.duration;

  // Determine current scene
  let sceneIdx = SCENES.findIndex(s => t >= s.start && t < s.end);
  if (sceneIdx === -1) sceneIdx = SCENES.length - 1;
  const scene = SCENES[sceneIdx];

  // Update HUD
  document.getElementById('hudCategory').textContent = scene.category;
  document.getElementById('hudScene').textContent = `SCENE ${String(scene.id).padStart(2,'0')} / 07`;
  const mins = Math.floor(t / 60);
  const secs = Math.floor(t % 60);
  const centis = Math.floor((t % 1) * 100);
  document.getElementById('hudTime').textContent = `${String(mins).padStart(2,'0')}:${String(secs).padStart(2,'0')}.${String(centis).padStart(2,'0')}`;

  // Scene visibility
  document.querySelectorAll('.scene').forEach((el, i) => {
    el.classList.toggle('active', i === sceneIdx);
  });

  // Scene 1: Spark Open (0.0 - 2.34)
  if (sceneIdx === 0) {
    const s = seg(t, 0, 2.34);
    const spark = document.querySelector('#scene1 .spark');
    const line = document.querySelector('#scene1 .line');
    const label = document.querySelector('#scene1 .label');
    const flood = document.querySelector('#scene1 .flood');
    const grid = document.querySelector('#scene1 .grid');

    // Spark pulse
    const sparkScale = spring(seg(t, 0, 0.47) * 10, 18, 0.6);
    spark.style.transform = `translate(-50%, -50%) scale(${sparkScale})`;

    // Line stretch
    const lineProg = spring(seg(t, 0.47, 1.2), 12, 0.8);
    line.style.width = `${lerp(0, 1920, lineProg)}px`;

    // Label fade
    const labelProg = seg(t, 1.2, 1.88);
    label.style.opacity = spring(labelProg * 5, 10, 0.8);

    // Flood
    const floodProg = spring(seg(t, 1.88, 2.34), 14, 0.82);
    flood.style.transform = `scaleY(${floodProg})`;
    grid.style.opacity = 1 - floodProg;
    label.style.opacity = 1 - floodProg;
    spark.style.opacity = 1 - floodProg;
    line.style.opacity = 1 - floodProg;
  }

  // Scene 2: Brand Slam (2.34 - 4.69)
  if (sceneIdx === 1) {
    const st = t - 2.34;
    const kicker = document.querySelector('#scene2 .kicker');
    const nameChars = document.querySelectorAll('#scene2 .char');
    const tagline = document.querySelector('#scene2 .tagline');
    const dot = document.querySelector('#scene2 .dot');

    kicker.style.opacity = spring(seg(st, 0, 0.47) * 5, 12, 0.8);

    nameChars.forEach((ch, i) => {
      const charStart = 0.47 + i * 0.029; // 1/16 note at 128 BPM
      const charProg = spring(seg(st, charStart, charStart + 0.3), 18, 0.7);
      ch.style.opacity = charProg;
      ch.style.transform = `translateY(${lerp(60, 0, charProg)}px) scale(${lerp(0.8, 1, charProg)})`;
    });

    tagline.style.opacity = spring(seg(st, 1.41, 1.9), 8, 0.9);

    const dotProg = spring(seg(st, 1.88, 2.35), 16, 0.7);
    dot.style.transform = `translateX(-50%) scale(${dotProg})`;
    dot.style.opacity = dotProg;
  }

  // Scene 3: Kinetic Triplet (4.69 - 8.44)
  if (sceneIdx === 2) {
    const st = t - 4.69;
    const word1 = document.querySelector('#scene3 .word.w1');
    const word2 = document.querySelector('#scene3 .word.w2');
    const word3 = document.querySelector('#scene3 .word.w3');
    const bg1 = document.querySelectorAll('#scene3 .bg-pattern')[0];
    const bg2 = document.querySelectorAll('#scene3 .bg-pattern')[1];
    const bg3 = document.querySelectorAll('#scene3 .bg-pattern')[2];
    const viewfinder = document.querySelector('#scene3 .viewfinder');

    // Word 1: DIAGNOSE (beats 0-2 of scene = 0.0 - 0.94s)
    const w1Prog = spring(seg(st, 0, 0.94), 16, 0.75);
    word1.style.opacity = w1Prog;
    word1.style.transform = `translate(-50%, -50%) scale(${lerp(0.8, 1, w1Prog)})`;
    bg1.style.opacity = w1Prog;

    // Word 2: MONITOR (beats 2-4 = 0.94 - 1.88s)
    const w2Prog = spring(seg(st, 0.94, 1.88), 16, 0.75);
    word2.style.opacity = w2Prog;
    word2.style.transform = `translate(-50%, -50%) scale(${lerp(0.8, 1, w2Prog)})`;
    bg2.style.opacity = w2Prog;

    // Word 3: OPTIMIZE (beats 4-6 = 1.88 - 2.81s) + handwritten draw
    const w3Prog = spring(seg(st, 1.88, 2.81), 16, 0.75);
    word3.style.opacity = w3Prog;
    word3.style.transform = `translate(-50%, -50%) scale(${lerp(0.8, 1, w3Prog)})`;
    viewfinder.style.opacity = w3Prog;
    bg3.style.opacity = w3Prog;

    // Handwritten draw effect for word 3 (stroke-dashoffset simulation via clip-path)
    if (st > 1.88 && st < 2.81) {
      const drawProg = seg(st, 1.88, 2.81);
      word3.style.clipPath = `inset(0 ${lerp(100, 0, drawProg)}% 0 0)`;
    } else if (st >= 2.81) {
      word3.style.clipPath = 'none';
    }
  }

  // Scene 4: Signature Visual - Particles (8.44 - 11.25)
  if (sceneIdx === 3) {
    const canvas = document.getElementById('particles');
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, 1920, 1080);

    const cam = cam4(t);
    ctx.save();
    ctx.translate(960, 540);
    ctx.scale(cam.scale, cam.scale);
    ctx.rotate(cam.rot);
    ctx.translate(cam.x, cam.y);

    const frameParticles = getParticles(t);
    frameParticles.forEach(p => {
      ctx.globalAlpha = p.alpha;
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x - 960, p.y - 540, p.size, 0, Math.PI * 2);
      ctx.fill();
    });

    // Connect nearby particles with lines
    ctx.strokeStyle = 'rgba(255,79,26,0.08)';
    ctx.lineWidth = 0.5;
    for (let i = 0; i < frameParticles.length; i += 3) {
      for (let j = i + 1; j < Math.min(i + 10, frameParticles.length); j += 2) {
        const a = frameParticles[i], b = frameParticles[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < 80) {
          ctx.globalAlpha = (1 - dist / 80) * 0.3 * a.alpha * b.alpha;
          ctx.beginPath();
          ctx.moveTo(a.x - 960, a.y - 540);
          ctx.lineTo(b.x - 960, b.y - 540);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  // Scene 5: Product Micro-moment (11.25 - 14.53)
  if (sceneIdx === 4) {
    const st = t - 11.25;
    const toggle1 = document.getElementById('toggle1');
    const toggle2 = document.getElementById('toggle2');
    const toggle3 = document.getElementById('toggle3');
    const btn = document.getElementById('optimizeBtn');
    const progressBar = document.getElementById('progressBar');
    const toast = document.getElementById('toast');

    // Camera subtle move
    const cardStack = document.querySelector('#scene5 .card-stack');
    const camX = Math.sin(t * 0.5) * 8;
    const camY = Math.cos(t * 0.7) * 5;
    cardStack.style.transform = `translate(calc(-50% + ${camX}px), calc(-50% + ${camY}px)) perspective(800px) rotateX(${-camY * 0.05}deg) rotateY(${camX * 0.05}deg)`;

    // Toggles activate on beats
    if (st > 0.47) toggle1.classList.add('on');
    if (st > 0.94) toggle2.classList.add('on');
    if (st > 1.41) toggle3.classList.add('on');

    // Button press
    if (st > 1.88 && st < 2.2) {
      btn.classList.add('loading');
      btn.textContent = 'Optimizing...';
    }

    // Progress fill
    const progProg = spring(seg(st, 2.2, 3.0), 8, 0.9);
    progressBar.style.width = `${progProg * 100}%`;

    // Toast + button done
    if (st > 3.0) {
      btn.classList.remove('loading');
      btn.textContent = 'Done ✓';
      btn.style.background = 'linear-gradient(135deg, #2E7D32, #1B5E20)';
      toast.classList.add('show');
    }
  }

  // Scene 7: Liquid Bridge (14.53 - 15.47)
  if (sceneIdx === 5) {
    const st = t - 14.53;
    const ring = document.querySelector('#scene7 .ring');
    const ringProg = spring(seg(st, 0, 0.94), 14, 0.7);
    ring.style.transform = `translate(-50%, -50%) scale(${ringProg * 3})`;
    ring.style.opacity = 1 - ringProg;
  }

  // Scene 8: End Card (15.47 - 17.5)
  if (sceneIdx === 6) {
    const st = t - 15.47;
    const logo = document.querySelector('#scene8 .logo');
    const tagline = document.querySelector('#scene8 .tagline');
    const urlTyped = document.querySelector('#scene8 .typed');
    const urlContainer = document.querySelector('#scene8 .url');
    const rule = document.querySelector('#scene8 .rule');

    logo.style.opacity = spring(seg(st, 0, 0.5), 10, 0.85);
    logo.style.transform = `translate(-50%, -50%) scale(${spring(seg(st, 0, 0.5), 14, 0.7)})`;

    tagline.style.opacity = spring(seg(st, 0.47, 1.0), 8, 0.9);

    // Typewriter effect for URL
    const fullUrl = 'github.com/02kenzz/WexoOptimizer';
    const typeProg = seg(st, 1.0, 2.5);
    const chars = Math.floor(fullUrl.length * typeProg);
    urlTyped.textContent = fullUrl.slice(0, chars);
    urlContainer.style.opacity = typeProg > 0 ? 1 : 0;

    // Rule expand
    const ruleProg = spring(seg(st, 1.5, 2.0), 10, 0.85);
    rule.style.width = `${ruleProg * 400}px`;
  }
}

window.seek = seek;

// Audio synthesis
window.buildAudio = async function(ctx) {
  const duration = VIDEO.duration;
  const sr = ctx.sampleRate;
  const schedule = (time, fn) => { setTimeout(() => fn(ctx.currentTime + time), 0); };

  // Master gain
  const master = ctx.createGain();
  master.gain.value = 0.7;
  master.connect(ctx.destination);

  // Kick drum
  const kick = (t) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150, t);
    osc.frequency.exponentialRampToValueAtTime(40, t + 0.3);
    gain.gain.setValueAtTime(1, t);
    gain.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    osc.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + 0.5);
  };

  // Clap
  const clap = (t) => {
    const buffer = ctx.createBuffer(1, sr * 0.3, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (sr * 0.05));
    const src = ctx.createBufferSource();
    const hp = ctx.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 800;
    const gain = ctx.createGain();
    src.buffer = buffer; gain.gain.value = 0.3;
    src.connect(hp); hp.connect(gain); gain.connect(master);
    src.start(t);
  };

  // Sub bass
  const sub = (t, freq, dur) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.4, t + 0.05);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + dur);
  };

  // Riser
  const riser = (t, dur) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const filter = ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 200;
    osc.type = 'sawtooth'; osc.frequency.setValueAtTime(60, t);
    osc.frequency.exponentialRampToValueAtTime(400, t + dur);
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(0.3, t + dur * 0.8);
    gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
    osc.connect(filter); filter.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + dur);
  };

  // Impact
  const impact = (t) => {
    const buffer = ctx.createBuffer(1, sr * 0.8, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.exp(-i / (sr * 0.15));
      data[i] = (Math.random() * 2 - 1) * env * (1 - i / data.length * 0.5);
    }
    const src = ctx.createBufferSource();
    const lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200;
    const gain = ctx.createGain();
    src.buffer = buffer; gain.gain.value = 0.6;
    src.connect(lp); lp.connect(gain); gain.connect(master);
    src.start(t);
  };

  // Blip
  const blip = (t, freq) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine'; osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.2, t); gain.gain.exponentialRampToValueAtTime(0.001, t + 0.15);
    osc.connect(gain); gain.connect(master);
    osc.start(t); osc.stop(t + 0.2);
  };

  // Whoosh
  const whoosh = (t) => {
    const buffer = ctx.createBuffer(1, sr * 0.4, sr);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < data.length; i++) {
      const env = Math.sin(i / data.length * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env * 0.5;
    }
    const src = ctx.createBufferSource();
    const bp = ctx.createBiquadFilter(); bp.type = 'bandpass'; bp.frequency.value = 2000; bp.Q = 5;
    const gain = ctx.createGain();
    src.buffer = buffer; gain.gain.value = 0.4;
    src.connect(bp); bp.connect(gain); gain.connect(master);
    src.start(t);
  };

  // Beat grid - kick every beat, clap on 2&4
  for (let bar = 0; bar < Math.ceil(duration / BAR); bar++) {
    const barStart = bar * BAR;
    for (let beat = 0; beat < 8; beat++) {
      const bt = barStart + beat * BEAT;
      if (bt >= duration) break;
      kick(bt);
      sub(bt, 55, BEAT * 1.5);
      if (beat % 2 === 1) clap(bt); // beats 2,4,6,8 (1-indexed: 2&4)
    }
  }

  // Key moments
  // 1.88s - Flood impact
  impact(1.88); riser(1.41, 0.47);

  // 2.34s - Brand slam
  impact(2.34); riser(2.0, 0.34);

  // 4.69s - Kinetic triplet start
  riser(4.22, 0.47);

  // Word blips at 4.69, 5.63, 6.56
  blip(4.69, 880); blip(5.63, 1100); blip(6.56, 1320);

  // 8.44s - Particle flow start
  whoosh(8.44); riser(8.0, 0.44);

  // 11.25s - Product UI
  whoosh(11.25); impact(11.25);

  // Toggle blips
  blip(11.72, 660); blip(12.19, 780); blip(12.66, 900);

  // Button press
  blip(13.13, 520);

  // 14.53s - Bridge
  impact(14.53); whoosh(14.53);

  // 15.47s - End card
  riser(15.0, 0.47);

  // Ring out
  const ringOsc = ctx.createOscillator();
  const ringGain = ctx.createGain();
  ringOsc.type = 'sine'; ringOsc.frequency.value = 880;
  ringGain.gain.setValueAtTime(0, 17.0); ringGain.gain.linearRampToValueAtTime(0.2, 17.05);
  ringGain.gain.exponentialRampToValueAtTime(0.001, 17.5);
  ringOsc.connect(ringGain); ringGain.connect(master);
  ringOsc.start(17.0); ringOsc.stop(17.5);
};
