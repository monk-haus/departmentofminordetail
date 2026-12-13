export const vertex = `#version 300 es
layout(location=0) in vec4 place;
layout(location=1) in vec2 spot;
uniform mat4 camera;
uniform float reach;
out vec2 bakedSpot;
flat out int part;
void main() {
  bakedSpot = spot;
  part = int(round(place.w * 32767.0));
  gl_Position = camera * vec4(place.xyz * reach, 1.0);
}`;

export const fragment = `#version 300 es
precision highp float;
in vec2 bakedSpot;
flat in int part;
uniform sampler2D machine;
uniform sampler2D objects;
uniform sampler2D desk;
uniform sampler2D wall;
uniform float flight;
uniform float moment;
out vec4 color;

float noise(vec2 cell) {
  return fract(sin(dot(cell, vec2(12.9898, 78.233)) + moment) * 43758.5453);
}

void main() {
  vec3 onMachine = texture(machine, bakedSpot).rgb;
  vec3 onObjects = texture(objects, bakedSpot).rgb;
  vec3 onDesk = texture(desk, bakedSpot).rgb;
  vec3 onWall = texture(wall, bakedSpot).rgb;
  if (part == 1) {
    vec2 fromMiddle = abs(bakedSpot * 2.0 - 1.0);
    float rim = smoothstep(0.72, 1.06, length(pow(fromMiddle, vec2(3.0))));
    float shine = smoothstep(0.55, 0.0, abs(bakedSpot.x + bakedSpot.y * 0.45 - 0.42)) * smoothstep(0.2, 1.0, bakedSpot.y) * 0.06;
    float fade = 1.0 - smoothstep(0.35, 0.95, flight);
    float shadow = (0.04 + rim * 0.2) * fade;
    color = vec4(vec3(shine * fade), shadow + shine * fade);
    return;
  }
  vec3 lit = part == 0 ? onMachine : part == 2 ? onObjects : part == 3 ? onWall : onDesk;
  color = vec4(lit + (noise(gl_FragCoord.xy) - 0.5) * 0.022, 1.0);
}`;
