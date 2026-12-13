import { isCompact } from "@/lib/media";
import { founder, type Pose } from "./founder";
import { lookAt, mix, mixVec, multiply, perspective, type Matrix, type Vec } from "./matrix";
import { fragment, vertex } from "./shaders";
import { things, type Thing } from "./things";

export const screen = { width: 1.64, height: 1.23 };

const screenCentre: Vec = [0, 1.98, 0.93];
const fov = Math.PI / 6;
const edition = 3;
const reach = 24;
const stride = 12;
const pictures = ["machine", "objects", "desk", "wall", "founder"];
const start = { eye: [2.45, 3.1, 11.6] as Vec, target: [-0.3, 1.4, 0.5] as Vec };
const settled = { eye: [1.9, 2.85, 10.8] as Vec, target: [-0.25, 1.42, 0.5] as Vec };

export type Plane = { width: number; height: number; left: number; top: number; boxWidth: number; boxHeight: number };
export type Box = { left: number; top: number; width: number; height: number };
export type Placement = { transform: string; grain: number; boxes: Box[] };
export type View = { drift: number; flight: number; glow: number; lamp: number; sway: [number, number]; light: number[]; pose: Pose };
export type Scene = { plane: Plane; draw: (view: View) => Placement; stop: () => void };

const lowCorner = ({ id, low }: Thing, shift: number): Vec => (id === founder.id ? [low[0] + shift, low[1], low[2]] : low);

const unpack = ({ body }: Response) => new Response(body?.pipeThrough(new DecompressionStream("gzip"))).arrayBuffer();

const fetchAll = async (signal: AbortSignal) => {
  const size = isCompact() ? "small" : "large";
  const load = async (name: string) => {
    const response = await fetch(`/intro/${name}?edition=${edition}`, { signal });
    if (!response.ok) throw new Error("An intro file is missing");
    return response;
  };
  const picture = async (name: string) => createImageBitmap(await (await load(name)).blob());
  return Promise.all([
    load("machine.bin").then(unpack),
    Promise.all(pictures.map((name) => picture(`${name}-${size}.webp`))),
  ]);
};

const compile = (gl: WebGL2RenderingContext, vertex: string, fragment: string) => {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]] as const) {
    const shader = gl.createShader(type);
    if (!shader) throw new Error("No shader");
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error("The intro shader did not link");
  return program;
};

const pictureTexture = (gl: WebGL2RenderingContext, slot: number, picture: ImageBitmap) => {
  gl.activeTexture(gl.TEXTURE0 + slot);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, picture);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const sharp = gl.getExtension("EXT_texture_filter_anisotropic");
  if (sharp) gl.texParameterf(gl.TEXTURE_2D, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
};

const planeFor = (width: number, height: number): Plane => {
  const ratio = screen.width / screen.height;
  const wide = width / height > ratio;
  const boxWidth = wide ? width : height * ratio;
  const boxHeight = wide ? width / ratio : height;
  return { width, height, boxWidth, boxHeight, left: (width - boxWidth) / 2, top: 0 };
};

const boxAround = (camera: Matrix, low: Vec, high: Vec): Box => {
  const corners = Array.from({ length: 8 }, (_, corner) => {
    const point = [0, 1, 2].map((axis) => (corner & (1 << axis) ? high : low)[axis]);
    const [x, y, , w] = [0, 1, 2, 3].map((row) => camera[row] * point[0] + camera[row + 4] * point[1] + camera[row + 8] * point[2] + camera[row + 12]);
    return [x / w, y / w];
  });
  const across = corners.map(([x]) => x);
  const down = corners.map(([, y]) => y);
  const left = Math.min(...across);
  const top = Math.min(...down);
  return { left, top, width: Math.max(...across) - left, height: Math.max(...down) - top };
};

export const createScene = async (canvas: HTMLCanvasElement, signal: AbortSignal): Promise<Scene> => {
  const gl = canvas.getContext("webgl2", { antialias: true, premultipliedAlpha: true });
  if (!gl) throw new Error("No WebGL");
  const [model, baked] = await fetchAll(signal);

  const width = window.innerWidth;
  const height = window.innerHeight;
  const density = Math.min(window.devicePixelRatio, 2);
  canvas.width = Math.round(width * density);
  canvas.height = Math.round(height * density);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;

  const program = compile(gl, vertex, fragment);
  const [vertices, indices] = new Uint32Array(model, 0, 2);
  const shape = gl.createVertexArray();
  gl.bindVertexArray(shape);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Uint8Array(model, 8, vertices * stride), gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint8Array(model, 8 + vertices * stride, indices * 2), gl.STATIC_DRAW);
  gl.vertexAttribPointer(0, 4, gl.SHORT, true, stride, 0);
  gl.vertexAttribPointer(1, 2, gl.UNSIGNED_SHORT, true, stride, 8);
  [0, 1].forEach((slot) => gl.enableVertexAttribArray(slot));

  const at = (name: string) => gl.getUniformLocation(program, name);
  const slots = { camera: at("camera"), flight: at("flight"), moment: at("moment"), glow: at("glow"), lamp: at("lamp"), light: at("light"), hidden: at("hidden"), pose: at("pose") };
  gl.useProgram(program);
  gl.uniform1f(at("reach"), reach);
  pictures.forEach((name, slot) => {
    gl.uniform1i(at(name), slot);
    pictureTexture(gl, slot, baked[slot]);
  });
  gl.enable(gl.DEPTH_TEST);
  gl.viewport(0, 0, canvas.width, canvas.height);
  gl.clearColor(0.02, 0.012, 0.008, 1);

  const aspect = width / height;
  const distance = Math.max(1, 1.5 / aspect);
  const steps = aspect < 1 ? founder.steps.tall : founder.steps.wide;
  gl.uniform1f(at("steps"), steps);
  const sideways = aspect < 1 ? -0.2 : 0;
  const stand = ({ eye, target: aim }: typeof start) => {
    const [x, y, z] = mixVec(aim, eye, distance);
    return { eye: [x + sideways, y, z] as Vec, target: [aim[0] + sideways, aim[1], aim[2]] as Vec };
  };
  const first = stand(start);
  const second = stand(settled);

  const plane = planeFor(width, height);
  const unit = screen.width / plane.boxWidth;
  const corner: Vec = [-(width * unit) / 2, screenCentre[1] + screen.height / 2, screenCentre[2]];
  const middle: Vec = [0, corner[1] - (height * unit) / 2, corner[2]];
  const landing: Vec = [0, middle[1], middle[2] + (height * unit) / 2 / Math.tan(fov / 2)];
  const lens = perspective(fov, aspect, 0.05, 60);
  const onScreen: Matrix = [unit, 0, 0, 0, 0, -unit, 0, 0, 0, 0, 1, 0, ...corner, 1];
  const toPixels: Matrix = [width / 2, 0, 0, 0, 0, -height / 2, 0, 0, 0, 0, 1, 0, width / 2, height / 2, 0, 1];

  let moment = 0;

  const draw = ({ drift, flight, glow, lamp, sway, light, pose }: View): Placement => {
    const hidden = 1 - pose.out;
    const still = mixVec(first.eye, second.eye, drift);
    const eye: Vec = [still[0] + sway[0] * 0.55 * distance, still[1] - sway[1] * 0.3 * distance, still[2]];
    const aim = mixVec(first.target, second.target, drift);
    const turn = 1 - (1 - flight) ** 2;
    const near = mix(0, 1, flight);
    const position: Vec = [mix(eye[0], landing[0], turn), mix(eye[1], landing[1], turn), mix(eye[2], landing[2], near)];
    const camera = multiply(lens, lookAt(position, mixVec(aim, middle, turn)));

    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.uniformMatrix4fv(slots.camera, false, camera);
    gl.uniform1f(slots.flight, flight);
    gl.uniform1f(slots.glow, glow);
    gl.uniform1f(slots.lamp, lamp);
    gl.uniform1fv(slots.light, light);
    gl.uniform1f(slots.hidden, hidden);
    gl.uniform1fv(slots.pose, [pose.heading, pose.rise, pose.lean, ...pose.legs, ...pose.body, ...pose.head]);
    gl.uniform1f(slots.moment, (moment = (moment + 1) % 60));
    gl.drawElements(gl.TRIANGLES, indices, gl.UNSIGNED_SHORT, 0);

    const placed = multiply(toPixels, multiply(camera, onScreen));
    const scale = placed[15];
    const flat = placed.map((value, index) => ((index & 3) === 2 || index >> 2 === 2 ? Number(index === 10) : value / scale));
    const shrink = Math.hypot(flat[4], flat[5]);
    return {
      transform: `matrix3d(${flat.map((value) => value.toFixed(9)).join(",")})`,
      boxes: things.map((thing) => boxAround(multiply(toPixels, camera), lowCorner(thing, steps * hidden), thing.high)),
      grain: 2 ** Math.max(0, Math.ceil(Math.log2(0.9 / shrink))),
    };
  };

  return { plane, draw, stop: () => gl.getExtension("WEBGL_lose_context")?.loseContext() };
};
