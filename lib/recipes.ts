type Tone = { at?: number; from: number; to?: number; length: number; peak: number; attack?: number; shape?: OscillatorType };
type Hiss = { at?: number; from: number; to?: number; length: number; peak: number; attack?: number; width?: number; filter?: BiquadFilterType };
type Kit = { tone: (tone: Tone) => void; hiss: (hiss: Hiss) => void };
type Recipe = (kit: Kit, strength: number) => void;

const silence = 0.0001;

const series = (count: number) => Array.from({ length: count }, (_, index) => index);

const around = (value: number, share = 0.06) => value * (1 + (Math.random() * 2 - 1) * share);

const noises = new WeakMap<BaseAudioContext, AudioBuffer>();

const noiseIn = (context: BaseAudioContext) => {
  const known = noises.get(context);
  if (known) return known;
  const buffer = context.createBuffer(1, context.sampleRate * 2, context.sampleRate);
  const samples = buffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
  noises.set(context, buffer);
  return buffer;
};

const kitFor = (context: BaseAudioContext, out: AudioNode, start: number): Kit => {
  const shaped = (begin: number, { length, peak, attack = 0.001 }: Pick<Tone, "length" | "peak" | "attack">) => {
    const gain = context.createGain();
    gain.gain.setValueAtTime(silence, begin);
    gain.gain.exponentialRampToValueAtTime(peak, begin + attack);
    gain.gain.exponentialRampToValueAtTime(silence, begin + length);
    gain.connect(out);
    return gain;
  };

  return {
    tone: (tone) => {
      const begin = start + (tone.at ?? 0);
      const source = context.createOscillator();
      source.type = tone.shape ?? "sine";
      source.frequency.setValueAtTime(tone.from, begin);
      source.frequency.exponentialRampToValueAtTime(tone.to ?? tone.from, begin + tone.length);
      source.connect(shaped(begin, tone));
      source.start(begin);
      source.stop(begin + tone.length);
    },
    hiss: (hiss) => {
      const begin = start + (hiss.at ?? 0);
      const source = context.createBufferSource();
      const filter = context.createBiquadFilter();
      source.buffer = noiseIn(context);
      source.loop = true;
      filter.type = hiss.filter ?? "bandpass";
      filter.Q.value = hiss.width ?? 1;
      filter.frequency.setValueAtTime(hiss.from, begin);
      filter.frequency.exponentialRampToValueAtTime(hiss.to ?? hiss.from, begin + hiss.length);
      source.connect(filter).connect(shaped(begin, hiss));
      source.start(begin, Math.random());
      source.stop(begin + hiss.length);
    },
  };
};

const knock = ({ tone, hiss }: Kit, at: number, pitch: number, peak: number) => {
  tone({ at, from: pitch * 1.5, to: pitch, length: 0.07, peak });
  hiss({ at, from: pitch * 9, length: 0.018, peak: peak * 0.8, width: 1.4 });
};

const click = ({ tone, hiss }: Kit, at: number, pitch: number, peak: number) => {
  hiss({ at, from: pitch, length: 0.012, peak, width: 2.2 });
  tone({ at, from: pitch * 0.16, to: pitch * 0.1, length: 0.026, peak: peak * 0.5 });
};

const bell = ({ tone }: Kit, at: number, pitch: number, peak: number, length: number) => {
  tone({ at, from: pitch, length, peak, attack: 0.006 });
  tone({ at, from: pitch * 1.003, length: length * 0.9, peak: peak * 0.5, attack: 0.01 });
  tone({ at, from: pitch * 2, length: length * 0.45, peak: peak * 0.22, attack: 0.004 });
  tone({ at, from: pitch * 3.01, length: length * 0.2, peak: peak * 0.1, attack: 0.002 });
};

const recipes = {
  press: (kit) => click(kit, 0, around(2300), 0.3),
  release: (kit) => click(kit, 0, around(3100), 0.14),
  key: (kit) => {
    click(kit, 0, around(1900, 0.12), 0.3);
    knock(kit, 0.006, around(210, 0.1), 0.12);
  },
  open: (kit) => {
    kit.hiss({ from: 500, to: 1900, length: 0.17, peak: 0.1, attack: 0.1, width: 0.8 });
    knock(kit, 0.15, around(190), 0.34);
  },
  close: (kit) => {
    knock(kit, 0, around(230), 0.26);
    kit.hiss({ at: 0.02, from: 1700, to: 420, length: 0.17, peak: 0.08, attack: 0.02, width: 0.8 });
  },
  drop: (kit) => knock(kit, 0, around(165), 0.36),
  square: (kit, strength) => click(kit, 0, around(strength ? 2500 : 1500, 0.04), 0.26),
  found: (kit) => {
    bell(kit, 0, 587.33, 0.16, 0.4);
    bell(kit, 0.09, 880, 0.18, 0.7);
  },
  missed: (kit) => {
    knock(kit, 0, 130, 0.3);
    knock(kit, 0.11, 104, 0.25);
  },
  stamp: (kit, strength) => {
    const pitch = strength ? 150 : 112;
    knock(kit, 0, pitch, 0.42);
    kit.hiss({ at: 0.01, from: pitch * 5, to: pitch * 2, length: 0.09, peak: 0.2, width: 0.7 });
    if (!strength) knock(kit, 0.09, pitch * 0.86, 0.2);
  },
  empty: (kit) =>
    series(16).forEach((index) =>
      kit.hiss({ at: index * 0.03 + Math.random() * 0.03, from: around(2600, 0.5), length: 0.03 + Math.random() * 0.06, peak: 0.42 * (1 - index / 20), width: 0.9 }),
    ),
  drive: (kit) => {
    kit.tone({ from: 92, to: 98, length: 0.95, peak: 0.07, attack: 0.16, shape: "triangle" });
    kit.hiss({ from: 900, length: 0.95, peak: 0.02, attack: 0.16, width: 0.6 });
    [0.06, 0.17, 0.215, 0.26, 0.4, 0.51, 0.555, 0.6, 0.645, 0.8].forEach((at) => {
      kit.tone({ at, from: around(150), to: 105, length: 0.034, peak: 0.16, shape: "square" });
      kit.hiss({ at, from: around(1250), length: 0.022, peak: 0.16, width: 1.6 });
    });
  },
  fill: (kit) => series(64).forEach((index) => click(kit, index * 0.02, around(1300 + index * 16, 0.08), 0.09 + index * 0.0007)),
  chime: (kit) => {
    [146.83, 220, 293.66, 369.99, 554.37].forEach((pitch, index) => bell(kit, index * 0.028, pitch, 0.135 - index * 0.015, 2.6 - index * 0.22));
    knock(kit, 0, 120, 0.2);
  },
  back: (kit) => {
    kit.hiss({ from: 900, to: 170, length: 1.45, peak: 0.16, attack: 0.6, width: 0.7 });
    kit.tone({ from: 105, to: 52, length: 1.45, peak: 0.08, attack: 0.6 });
  },
  forward: (kit) => {
    kit.hiss({ from: 170, to: 1000, length: 1.5, peak: 0.16, attack: 0.8, width: 0.7 });
    kit.tone({ from: 52, to: 110, length: 1.5, peak: 0.08, attack: 0.8 });
  },
  dark: (kit) => {
    click(kit, 0, 1500, 0.34);
    kit.tone({ at: 0.02, from: 1900, to: 60, length: 0.24, peak: 0.06 });
  },
  lit: (kit) => {
    click(kit, 0, 1700, 0.34);
    knock(kit, 0.05, 96, 0.3);
    kit.tone({ at: 0.05, from: 70, to: 118, length: 0.5, peak: 0.07, attack: 0.12 });
  },
  step: (kit, strength) => {
    kit.hiss({ from: around(420, 0.2), length: 0.055, peak: 0.16 * strength, width: 0.8 });
    kit.tone({ from: around(128, 0.1), to: 78, length: 0.06, peak: 0.17 * strength });
  },
} satisfies Record<string, Recipe>;

export type SoundName = keyof typeof recipes;

const roomIn = (context: BaseAudioContext) => {
  const length = Math.round(context.sampleRate * 0.22);
  const room = context.createBuffer(2, length, context.sampleRate);
  for (const channel of [0, 1]) {
    const samples = room.getChannelData(channel);
    for (let index = 0; index < length; index++) samples[index] = (Math.random() * 2 - 1) * (1 - index / length) ** 4;
  }
  return room;
};

export const createSpeaker = (context: BaseAudioContext) => {
  const input = context.createGain();
  const softener = context.createBiquadFilter();
  const room = context.createConvolver();
  const wet = context.createGain();
  const limiter = context.createDynamicsCompressor();
  softener.type = "lowpass";
  softener.frequency.value = 7200;
  room.buffer = roomIn(context);
  wet.gain.value = 0.28;
  input.gain.value = 0.8;
  limiter.threshold.value = -10;
  input.connect(softener);
  softener.connect(limiter);
  softener.connect(room).connect(wet).connect(limiter);
  limiter.connect(context.destination);

  return (name: SoundName, strength = 1) => {
    const voice = context.createGain();
    voice.connect(input);
    recipes[name](kitFor(context, voice, context.currentTime + 0.005), strength);
    return voice;
  };
};
