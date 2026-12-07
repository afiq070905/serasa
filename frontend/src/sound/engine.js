// Generator suara relaksasi berbasis Web Audio API (tanpa file audio, ringan, bisa diputar offline).

function noiseBuffer(ctx, type) {
  const length = ctx.sampleRate * 4;
  const buffer = ctx.createBuffer(2, length, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const data = buffer.getChannelData(ch);
    let last = 0;
    for (let i = 0; i < length; i++) {
      const white = Math.random() * 2 - 1;
      if (type === "brown") {
        last = (last + 0.02 * white) / 1.02;
        data[i] = last * 3.5;
      } else {
        data[i] = white;
      }
    }
  }
  return buffer;
}

function loopNoise(ctx, buffers, type, filters, gainValue, out) {
  const src = ctx.createBufferSource();
  src.buffer = buffers[type];
  src.loop = true;
  src.loopStart = Math.random();
  let node = src;
  filters.forEach(([filterType, freq, q = 0.7]) => {
    const f = ctx.createBiquadFilter();
    f.type = filterType;
    f.frequency.value = freq;
    f.Q.value = q;
    node.connect(f);
    node = f;
  });
  const g = ctx.createGain();
  g.gain.value = gainValue;
  node.connect(g).connect(out);
  src.start();
  return { src, gain: g, last: node };
}

function lfo(ctx, rate, depth, target) {
  const osc = ctx.createOscillator();
  const amp = ctx.createGain();
  osc.frequency.value = rate;
  amp.gain.value = depth;
  osc.connect(amp).connect(target);
  osc.start();
  return osc;
}

function every(min, max, fn) {
  let id;
  const tick = () => { fn(); id = setTimeout(tick, min + Math.random() * (max - min)); };
  id = setTimeout(tick, min);
  return () => clearTimeout(id);
}

function burst(ctx, buffers, out, { duration, freq, gain, type = "highpass" }) {
  const src = ctx.createBufferSource();
  src.buffer = buffers.white;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.value = freq;
  const g = ctx.createGain();
  const t = ctx.currentTime;
  g.gain.setValueAtTime(gain, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  src.connect(f).connect(g).connect(out);
  src.start(t, Math.random() * 3, duration + 0.05);
}

function chirp(ctx, out) {
  const t = ctx.currentTime;
  const base = 2600 + Math.random() * 1800;
  const notes = 2 + Math.floor(Math.random() * 4);
  for (let n = 0; n < notes; n++) {
    const start = t + n * (0.12 + Math.random() * 0.08);
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(base, start);
    osc.frequency.exponentialRampToValueAtTime(base * (1.2 + Math.random() * 0.4), start + 0.06);
    osc.frequency.exponentialRampToValueAtTime(base * 0.9, start + 0.1);
    g.gain.setValueAtTime(0.0001, start);
    g.gain.exponentialRampToValueAtTime(0.05, start + 0.02);
    g.gain.exponentialRampToValueAtTime(0.0001, start + 0.11);
    osc.connect(g).connect(out);
    osc.start(start);
    osc.stop(start + 0.13);
  }
}

const BUILDERS = {
  rain(ctx, b, out) {
    const hiss = loopNoise(ctx, b, "white", [["highpass", 600], ["lowpass", 7000]], 0.22, out);
    const body = loopNoise(ctx, b, "brown", [["lowpass", 500]], 0.5, out);
    const stopDrops = every(40, 160, () => burst(ctx, b, out, { duration: 0.03, freq: 2500 + Math.random() * 3000, gain: 0.05 + Math.random() * 0.08, type: "bandpass" }));
    return [hiss.src, body.src, stopDrops];
  },
  ocean(ctx, b, out) {
    const wave = loopNoise(ctx, b, "brown", [["lowpass", 900]], 0.5, out);
    const foam = loopNoise(ctx, b, "white", [["bandpass", 1200, 0.4]], 0.04, out);
    const l1 = lfo(ctx, 0.09, 0.42, wave.gain.gain);
    const l2 = lfo(ctx, 0.09, 0.035, foam.gain.gain);
    return [wave.src, foam.src, l1, l2];
  },
  forest(ctx, b, out) {
    const leaves = loopNoise(ctx, b, "brown", [["bandpass", 700, 0.5]], 0.35, out);
    const l = lfo(ctx, 0.15, 0.15, leaves.gain.gain);
    const stopBirds = every(1500, 5000, () => chirp(ctx, out));
    return [leaves.src, l, stopBirds];
  },
  fire(ctx, b, out) {
    const roar = loopNoise(ctx, b, "brown", [["lowpass", 350]], 0.6, out);
    const stopCrackle = every(60, 320, () => burst(ctx, b, out, { duration: 0.008 + Math.random() * 0.03, freq: 1800, gain: 0.15 + Math.random() * 0.3 }));
    return [roar.src, stopCrackle];
  },
  wind(ctx, b, out) {
    const w = loopNoise(ctx, b, "white", [["bandpass", 500, 1.2]], 0.25, out);
    const filter = w.last;
    const l1 = lfo(ctx, 0.07, 280, filter.frequency);
    const l2 = lfo(ctx, 0.11, 0.12, w.gain.gain);
    return [w.src, l1, l2];
  },
  stream(ctx, b, out) {
    const water = loopNoise(ctx, b, "white", [["bandpass", 2200, 0.6], ["lowpass", 5000]], 0.12, out);
    const low = loopNoise(ctx, b, "brown", [["lowpass", 700]], 0.25, out);
    const stopBubbles = every(80, 300, () => burst(ctx, b, out, { duration: 0.05, freq: 600 + Math.random() * 900, gain: 0.06, type: "bandpass" }));
    return [water.src, low.src, stopBubbles];
  },
};

export class SoundEngine {
  constructor() {
    this.ctx = null;
    this.layers = {};
  }

  ensure() {
    if (!this.ctx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      this.ctx = new Ctx();
      this.master = this.ctx.createGain();
      this.master.gain.value = 0.8;
      this.master.connect(this.ctx.destination);
      this.buffers = { white: noiseBuffer(this.ctx, "white"), brown: noiseBuffer(this.ctx, "brown") };
    }
    if (this.ctx.state === "suspended") this.ctx.resume();
    return this.ctx;
  }

  start(id, volume) {
    if (this.layers[id]) return;
    const ctx = this.ensure();
    const out = ctx.createGain();
    out.gain.setValueAtTime(0.0001, ctx.currentTime);
    out.gain.exponentialRampToValueAtTime(Math.max(volume, 0.0001), ctx.currentTime + 1.2);
    out.connect(this.master);
    this.layers[id] = { out, parts: BUILDERS[id](ctx, this.buffers, out) };
  }

  stop(id) {
    const layer = this.layers[id];
    if (!layer) return;
    delete this.layers[id];
    const t = this.ctx.currentTime;
    layer.out.gain.cancelScheduledValues(t);
    layer.out.gain.setValueAtTime(Math.max(layer.out.gain.value, 0.0001), t);
    layer.out.gain.exponentialRampToValueAtTime(0.0001, t + 0.8);
    setTimeout(() => {
      layer.parts.forEach((p) => (typeof p === "function" ? p() : p.stop()));
      layer.out.disconnect();
    }, 900);
  }

  setVolume(id, volume) {
    const layer = this.layers[id];
    if (layer) layer.out.gain.setTargetAtTime(Math.max(volume, 0.0001), this.ctx.currentTime, 0.1);
  }

  setMaster(volume) {
    if (this.master) this.master.gain.setTargetAtTime(volume, this.ctx.currentTime, 0.1);
  }

  pause() { if (this.ctx) this.ctx.suspend(); }
  resume() { if (this.ctx) this.ctx.resume(); }
}
