import { Easing, interpolate, spring } from "remotion";

export const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
export const eio = Easing.bezier(0.65, 0, 0.35, 1);
export const eout = Easing.bezier(0.16, 1, 0.3, 1);
export const ein = Easing.bezier(0.7, 0, 0.84, 0);

export const tw = (f: number, a: number, b: number, from = 0, to = 1, easing = eio) =>
  interpolate(f, [a, b], [from, to], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing,
  });

/** Entra entre a..a+d y sale entre b..b+d (0→1→0). */
export const inOut = (f: number, a: number, b: number, d = 12, dOut = d) =>
  Math.min(tw(f, a, a + d, 0, 1, eout), tw(f, b, b + dOut, 1, 0, eio));

export const track = (f: number, keys: [number, number][], easing = eio) => {
  if (f <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [fa, va] = keys[i];
    const [fb, vb] = keys[i + 1];
    if (f <= fb) return fb === fa ? vb : va + (vb - va) * easing((f - fa) / (fb - fa));
  }
  return keys[keys.length - 1][1];
};

export type Cam = { x: number; y: number; z: number };
export const trackCam = (f: number, keys: [number, Cam][]): Cam => ({
  x: track(f, keys.map(([k, c]) => [k, c.x])),
  y: track(f, keys.map(([k, c]) => [k, c.y])),
  z: track(f, keys.map(([k, c]) => [k, c.z])),
});

export const pop = (f: number, fps: number, start: number, soft = false) =>
  spring({
    frame: f - start,
    fps,
    config: soft ? { damping: 200, stiffness: 120 } : { damping: 15, stiffness: 150, mass: 0.8 },
  });

/** Transformación cámara → viewport (cover + zoom, con bordes sujetos). */
export const camXf = (cam: Cam, sw: number, sh: number, vw: number, vh: number) => {
  const s = Math.max(vw / sw, vh / sh) * cam.z;
  const tx = clamp(vw / 2 - cam.x * s, vw - sw * s, 0);
  const ty = clamp(vh / 2 - cam.y * s, vh - sh * s, 0);
  return { s, tx, ty };
};
export const toView = (cam: Cam, sw: number, sh: number, vw: number, vh: number, x: number, y: number) => {
  const { s, tx, ty } = camXf(cam, sw, sh, vw, vh);
  return { x: tx + x * s, y: ty + y * s };
};

export const money = (n: number) =>
  "$ " + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".") + ",00";

export const typed = (text: string, f: number, a: number, b: number) =>
  text.slice(0, Math.round(tw(f, a, b, 0, text.length, Easing.linear)));
