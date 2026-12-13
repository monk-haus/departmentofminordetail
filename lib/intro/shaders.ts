export const vertex = `#version 300 es
layout(location=0) in vec4 place;
layout(location=1) in vec2 spot;
uniform mat4 camera;
uniform float reach;
uniform float steps;
uniform float hidden;
out vec2 bakedSpot;
out vec3 point;
flat out int part;
flat out int thing;
out float turnedAway;
uniform float pose[12];

const vec3 base = vec3(-3.75, 0.0, -1.0);
const float size = 0.148;
const float bakedHeading = 0.3142;

vec2 spin(vec2 arm, float angle) {
  return vec2(arm.x * cos(angle) + arm.y * sin(angle), arm.y * cos(angle) - arm.x * sin(angle));
}

vec3 walk(vec3 placed) {
  vec3 joint = placed - base;
  joint.xz = spin(joint.xz, -bakedHeading);
  joint /= size;
  if (thing == 9) {
    float hips = smoothstep(2.6, 3.6, joint.y);
    float side = smoothstep(-0.02 - 0.5 * hips, 0.02 + 0.5 * hips, joint.x);
    vec2 leg = mix(vec2(pose[5], pose[6]), vec2(pose[3], pose[4]), side);
    vec2 shin = joint.yz - vec2(1.95, 0.1);
    joint.yz = vec2(1.95, 0.1) + spin(shin, -leg.y * smoothstep(2.5, 1.3, joint.y));
    vec2 thigh = joint.yz - vec2(3.7, 0.0);
    joint.yz = vec2(3.7, 0.0) + spin(thigh, leg.x * smoothstep(4.0, 2.9, joint.y));
  } else {
    if (thing == 8) {
      float neck = smoothstep(6.0, 6.8, joint.y);
      vec3 skull = joint - vec3(0.0, 6.7, -0.1);
      skull.xz = spin(skull.xz, pose[9] * neck);
      skull.yz = spin(skull.yz, -pose[10] * neck);
      skull.xy = spin(skull.xy, pose[11] * neck);
      joint = skull + vec3(0.0, 6.7, -0.1);
    }
    joint.xz = spin(joint.xz, pose[7]);
    joint.xy = vec2(0.0, 3.8) + spin(joint.xy - vec2(0.0, 3.8), pose[8]);
  }
  joint *= size;
  joint.xz = spin(joint.xz, pose[0]);
  float tall = joint.y / 1.5;
  joint.x -= pose[2] * 0.36 * tall * tall;
  joint.y += pose[1];
  return base + joint + vec3(steps * hidden, 0.0, 0.0);
}

void main() {
  bakedSpot = spot;
  int kind = int(round(place.w * 32767.0));
  thing = kind > 7 ? kind >> 3 : 0;
  part = kind > 7 ? kind & 7 : kind;
  point = place.xyz * reach;
  turnedAway = smoothstep(0.0, -1.2, pose[0]);
  if (part == 4) point = walk(point);
  gl_Position = camera * vec4(point, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec2 bakedSpot;
in vec3 point;
flat in int part;
flat in int thing;
in float turnedAway;
uniform sampler2D machine;
uniform sampler2D objects;
uniform sampler2D desk;
uniform sampler2D wall;
uniform sampler2D founder;
uniform float steps;
uniform float hidden;
uniform float flight;
uniform float moment;
uniform float glow;
uniform float lamp;
uniform float light[7];
out vec4 color;

float noise(vec2 cell) {
  return fract(sin(dot(cell, vec2(12.9898, 78.233)) + moment) * 43758.5453);
}

void main() {
  vec3 onMachine = texture(machine, bakedSpot).rgb;
  vec3 onObjects = texture(objects, bakedSpot).rgb;
  vec3 onDesk = texture(desk, bakedSpot).rgb;
  vec3 onWall = texture(wall, bakedSpot).rgb;
  vec3 onFounder = texture(founder, bakedSpot).rgb;
  if (part == 1) {
    vec2 fromMiddle = abs(bakedSpot * 2.0 - 1.0);
    float rim = smoothstep(0.72, 1.06, length(pow(fromMiddle, vec2(3.0))));
    float shine = smoothstep(0.55, 0.0, abs(bakedSpot.x + bakedSpot.y * 0.45 - 0.42)) * smoothstep(0.2, 1.0, bakedSpot.y) * 0.06;
    float fade = 1.0 - smoothstep(0.35, 0.95, flight);
    float shadow = (0.04 + rim * 0.2) * fade;
    color = vec4(vec3(shine * fade), shadow + shine * fade);
    return;
  }
  vec3 lit = part == 0 ? onMachine : part == 2 ? onObjects : part == 3 ? onWall : part == 4 ? onFounder : onDesk;
  if (part == 0 && thing == 0) {
    vec2 pastCorner = max(abs(point.xy - vec2(0.0, 1.98)) - vec2(0.881, 0.676), 0.0);
    bool besideScreen = point.z > 0.9 && point.z < 1.12 && length(pastCorner) < 0.146;
    if (besideScreen) lit *= mix(vec3(0.3, 0.26, 0.2), vec3(1.0), glow);
    bool onLamp = point.z > 1.09 && abs(point.x - 1.06) < 0.034 && abs(point.y - 0.72) < 0.024;
    if (onLamp) lit *= mix(vec3(0.12, 0.17, 0.1), vec3(1.0), lamp);
  }
  if (thing > 0 && part != 4) lit = mix(lit, pow(lit, vec3(0.78)) * 1.12, light[thing - 1]);
  float shade = 1.0;
  if (part == 4) lit = pow(lit, vec3(mix(1.0, 0.78, turnedAway))) * mix(1.0, 1.15, turnedAway) * mix(1.0, 0.4, smoothstep(0.5, 1.0, hidden));
  if (part == -1) {
    float fromFeet = length((point.xz - vec2(-3.69 + steps * hidden, -1.04)) * vec2(1.0, 1.25));
    lit *= 1.0 - 0.72 * smoothstep(0.42, 0.08, fromFeet);
  }
  if (part == 3) shade = smoothstep(7.6, 4.2, point.y) * smoothstep(-1.5, -0.2, point.y);
  if (part == -1) shade = smoothstep(8.5, 3.0, point.z) * (1.0 - smoothstep(2.4, 4.2, point.z) * smoothstep(1.8, 3.8, point.x));
  lit = mix(vec3(0.02, 0.012, 0.008), lit, shade);
  color = vec4(lit + (noise(gl_FragCoord.xy) - 0.5) * 0.022, 1.0);
}`;
