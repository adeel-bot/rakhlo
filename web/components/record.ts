/** Three original tunes, played live with Web Audio. No audio files, no licences. */
export const tunes = [
  {
    name: "Long Shadow",
    label: "#c98a2b",
    bpm: 72,
    chords: [
      [41, 57, 60, 64, 67],
      [40, 55, 59, 62, 67],
      [38, 53, 57, 60, 64],
      [36, 52, 55, 59, 64],
    ],
    melody: [
      72, 0, 0, 76, 0, 74, 72, 0, 71, 0, 0, 67, 0, 0, 0, 0, 69, 0, 72, 0, 0, 76,
      0, 74, 72, 0, 0, 0, 67, 0, 0, 0,
    ],
  },
  {
    name: "Second Cup",
    label: "#2a48b8",
    bpm: 84,
    chords: [
      [43, 58, 62, 65, 69],
      [36, 58, 64, 67, 70],
      [41, 57, 60, 64, 67],
      [38, 54, 60, 63, 69],
    ],
    melody: [
      74, 0, 77, 0, 81, 0, 0, 79, 0, 76, 0, 74, 0, 0, 72, 0, 76, 0, 0, 72, 0, 69,
      0, 0, 0, 72, 0, 75, 0, 74, 0, 0,
    ],
  },
  {
    name: "Last Customer",
    label: "#7fa68c",
    bpm: 64,
    chords: [
      [45, 60, 64, 67, 71],
      [38, 60, 65, 69, 72],
      [43, 59, 65, 69, 74],
      [36, 59, 64, 67, 74],
    ],
    melody: [
      0, 0, 76, 0, 0, 79, 0, 0, 77, 0, 0, 0, 76, 0, 72, 0, 0, 0, 74, 0, 0, 77, 0,
      74, 71, 0, 0, 0, 0, 0, 0, 0,
    ],
  },
] as const;

const hz = (note: number) => 440 * 2 ** ((note - 69) / 12);

export function press(ctx: BaseAudioContext, tune: number) {
  const { bpm, chords, melody } = tunes[tune];
  const eighth = 30 / bpm;
  const master = ctx.createGain();
  const warm = ctx.createBiquadFilter();
  const glue = ctx.createDynamicsCompressor();
  const room = ctx.createConvolver();
  const send = ctx.createGain();
  warm.type = "lowpass";
  warm.frequency.value = 4200;
  send.gain.value = 0.22;
  warm.connect(glue);
  warm.connect(send).connect(room).connect(glue);
  glue.connect(master).connect(ctx.destination);

  const rate = ctx.sampleRate;
  const echo = ctx.createBuffer(2, rate * 1.6, rate);
  for (let c = 0; c < 2; c++) {
    const data = echo.getChannelData(c);
    for (let i = 0; i < data.length; i++)
      data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) ** 3;
  }
  room.buffer = echo;
  const hiss = ctx.createBuffer(1, rate * 4, rate);
  const dust = ctx.createBuffer(1, rate * 4, rate);
  const h = hiss.getChannelData(0);
  const d = dust.getChannelData(0);
  for (let i = 0; i < h.length; i++) {
    h[i] = Math.random() * 2 - 1;
    d[i] =
      h[i] * 0.012 +
      (Math.random() < 0.00012 ? (Math.random() - 0.5) * 0.9 : 0);
  }
  const surface = ctx.createBufferSource();
  const surfaceLevel = ctx.createGain();
  surface.buffer = dust;
  surface.loop = true;
  surfaceLevel.gain.value = 0.16;
  surface.connect(surfaceLevel).connect(warm);
  surface.start();

  function keys(note: number, at: number, length: number, level: number) {
    const tone = ctx.createOscillator();
    const bell = ctx.createOscillator();
    const bite = ctx.createGain();
    const amp = ctx.createGain();
    tone.frequency.value = hz(note);
    tone.detune.value = Math.random() * 6 - 3;
    bell.frequency.value = hz(note) * 2;
    bite.gain.setValueAtTime(hz(note) * 1.1, at);
    bite.gain.exponentialRampToValueAtTime(hz(note) * 0.08, at + 0.5);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(level, at + 0.012);
    amp.gain.exponentialRampToValueAtTime(level * 0.35, at + length * 0.6);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    bell.connect(bite).connect(tone.frequency);
    tone.connect(amp).connect(warm);
    for (const o of [tone, bell]) {
      o.start(at);
      o.stop(at + length + 0.05);
    }
  }
  function low(note: number, at: number, length: number) {
    const tone = ctx.createOscillator();
    const amp = ctx.createGain();
    tone.type = "triangle";
    tone.frequency.value = hz(note);
    amp.gain.setValueAtTime(0.0001, at);
    amp.gain.exponentialRampToValueAtTime(0.2, at + 0.02);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    tone.connect(amp).connect(warm);
    tone.start(at);
    tone.stop(at + length + 0.05);
  }
  function kick(at: number) {
    const tone = ctx.createOscillator();
    const amp = ctx.createGain();
    tone.frequency.setValueAtTime(110, at);
    tone.frequency.exponentialRampToValueAtTime(42, at + 0.12);
    amp.gain.setValueAtTime(0.32, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + 0.26);
    tone.connect(amp).connect(warm);
    tone.start(at);
    tone.stop(at + 0.3);
  }
  function brush(at: number, level: number, length: number, tone: number) {
    const noise = ctx.createBufferSource();
    const band = ctx.createBiquadFilter();
    const amp = ctx.createGain();
    noise.buffer = hiss;
    band.type = "bandpass";
    band.frequency.value = tone;
    amp.gain.setValueAtTime(level, at);
    amp.gain.exponentialRampToValueAtTime(0.0001, at + length);
    noise.connect(band).connect(amp).connect(warm);
    noise.start(at, Math.random() * 3);
    noise.stop(at + length + 0.02);
  }

  /** Writes one eighth note. Every fourth round rests the melody so it can breathe. */
  function step(n: number, start: number) {
    const beat = n % 8;
    const chord = chords[Math.floor(n / 8) % 4];
    const at = start + n * eighth + (n % 2 ? eighth * 0.16 : 0);
    if (beat === 0) {
      chord.slice(1).forEach((note, i) =>
        keys(note, at + i * 0.018, eighth * 7, 0.055),
      );
      low(chord[0], at, eighth * 3.4);
      kick(at);
    }
    if (beat === 5) {
      chord.slice(2).forEach((note) => keys(note, at, eighth * 2, 0.03));
      low(chord[0] + 7, at, eighth * 1.6);
      kick(at);
    }
    if (beat === 2 || beat === 6) brush(at, 0.11, 0.17, 1700);
    brush(at, beat % 2 ? 0.022 : 0.036, 0.05, 6800);
    const lead = melody[n % 32];
    if (lead && Math.floor(n / 32) % 4 !== 3) keys(lead, at, eighth * 3, 0.075);
  }
  return { master, step, eighth };
}

export function playRecord(tune: number) {
  const ctx = new AudioContext();
  const { master, step, eighth } = press(ctx, tune);
  const start = ctx.currentTime + 1.5;
  let next = 0;
  master.gain.setValueAtTime(0, ctx.currentTime);
  master.gain.linearRampToValueAtTime(0.8, ctx.currentTime + 1.2);
  const write = () => {
    while (start + next * eighth < ctx.currentTime + 0.4) step(next++, start);
  };
  write();
  const clock = setInterval(write, 80);
  return () => {
    clearInterval(clock);
    const now = ctx.currentTime;
    master.gain.cancelScheduledValues(now);
    master.gain.setValueAtTime(master.gain.value, now);
    master.gain.linearRampToValueAtTime(0, now + 0.6);
    setTimeout(() => void ctx.close(), 700);
  };
}
