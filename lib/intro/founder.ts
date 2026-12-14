export const founder = {
  id: "founder",
  label: "The founder, on Instagram",
  url: "https://www.instagram.com/ziad.tif/",
  steps: { wide: 0.97, tall: 1.14 },
};

export type Pose = {
  out: number;
  heading: number;
  rise: number;
  lean: number;
  legs: [number, number, number, number];
  body: [number, number];
  head: [number, number, number];
};

export type Walker = { pose: Pose; move: (passed: number, wanted: boolean, look: [number, number]) => void };

const facing = { rest: 0.31, viewer: 0.42, left: -1.3, right: 1.75 };
const pace = 0.82;
const stepLength = 0.3;
const legLength = 0.53;
const swing = 0.3;
const kneeBend = 0.95;
const nodTime = 620;

const limit = (value: number, most: number) => Math.min(most, Math.max(-most, value));

const spring = (stiffness: number, damping: number) => {
  let speed = 0;
  return (value: number, wanted: number, seconds: number) => {
    speed += ((wanted - value) * stiffness - speed * damping) * seconds;
    return value + speed * seconds;
  };
};

export const createWalker = (onStep: (strength: number) => void): Walker => {
  const pose: Pose = { out: 0, heading: facing.rest, rise: 0, lean: 0, legs: [0, 0, 0, 0], body: [0, 0], head: [0, 0, 0] };
  const turnBody = spring(95, 17);
  const turnHead = spring(150, 20);
  const tiltHead = spring(130, 18);
  const leanOut = spring(60, 14);
  let speed = 0;
  let stride = 0;
  let checked = 0;
  let stood = 0;
  let age = 0;

  const step = (seconds: number, wanted: boolean, look: [number, number]) => {
    const hidden = pose.out < 0.001;
    const left = (wanted ? 1 : 0) - pose.out;
    const arrived = Math.abs(left) < 0.004;
    age += seconds;
    checked = wanted && hidden ? checked + seconds : wanted ? checked : 0;
    const checking = wanted && hidden && checked < 0.48;
    const walking = !arrived && !checking;

    const direction = left > 0 ? facing.left : facing.right;
    const nearlyThere = wanted && Math.abs(left) < 0.17;
    const bodyAim = !walking || nearlyThere ? facing.rest : direction;
    pose.heading = turnBody(pose.heading, bodyAim, seconds);

    const turned = nearlyThere ? 1 : Math.max(0, Math.cos(pose.heading - direction)) ** 2;
    const wantedSpeed = walking ? Math.sign(left) * Math.min(pace, Math.abs(left) * 5 + 0.06) * turned : 0;
    speed += (wantedSpeed - speed) * (1 - Math.exp(-seconds * 11));
    const next = pose.out + speed * seconds;
    if (arrived || (left > 0 ? next >= 1 : next <= 0)) {
      pose.out = wanted ? 1 : 0;
      speed = 0;
    } else if (walking) {
      pose.out = next;
    }

    const effort = Math.min(1, Math.abs(speed) / (pace * 0.6));
    const landed = Math.floor(stride / Math.PI + 0.5);
    stride += (Math.abs(speed) * seconds * Math.PI) / stepLength;
    if (Math.floor(stride / Math.PI + 0.5) !== landed) onStep(effort * (0.5 + pose.out * 0.5));
    const reach = Math.sin(stride) * swing * effort;
    const lift = Math.cos(stride) * effort;
    pose.legs = [reach, Math.max(0, lift) * kneeBend, -reach, Math.max(0, -lift) * kneeBend];

    const settled = wanted && pose.out === 1;
    stood = settled ? stood + seconds * 1000 : 0;
    const ease = Math.min(1, stood / 900);
    const breath = Math.sin(age * 1.9) * ease;
    const shift = Math.sin(age * 0.8) * ease;
    pose.rise = -legLength * (1 - Math.cos(reach)) + breath * 0.003;
    pose.lean = leanOut(pose.lean, wanted ? Math.max(0, 1 - pose.out * 4) : 0, seconds);
    pose.body = [-reach * 0.35, -lift * 0.045 + shift * 0.014];

    const glance = wanted ? facing.viewer + look[0] * 0.22 : direction;
    const gaze = limit((walking && !nearlyThere && wanted ? (glance + pose.heading) / 2 : glance) - pose.heading, 0.95);
    const nod = stood > 140 && stood < 140 + nodTime ? Math.sin(((stood - 140) / nodTime) * Math.PI) ** 2 * 0.2 : 0;
    pose.head[0] = turnHead(pose.head[0], arrived && !wanted ? 0 : gaze, seconds);
    pose.head[1] = tiltHead(pose.head[1], settled ? look[1] * 0.08 + nod : Math.abs(reach) * 0.1, seconds);
    pose.head[2] = -pose.body[1] * 0.7 - pose.lean * 0.12;
  };

  const move = (passed: number, wanted: boolean, look: [number, number]) => {
    const parts = Math.max(1, Math.ceil(passed / 8));
    for (let part = 0; part < parts; part++) step(passed / parts / 1000, wanted, look);
  };

  return { pose, move };
};
