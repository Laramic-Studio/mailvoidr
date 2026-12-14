import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { MARK } from "../components/ui";

const W = 2.3;
const H = 1.5;
const D = 0.022;
const R = 0.07;

function roundedRect() {
  const s = new THREE.Shape();
  const [x, y] = [-W / 2, -H / 2];
  s.moveTo(x + R, y);
  s.lineTo(x + W - R, y).quadraticCurveTo(x + W, y, x + W, y + R);
  s.lineTo(x + W, y + H - R).quadraticCurveTo(x + W, y + H, x + W - R, y + H);
  s.lineTo(x + R, y + H).quadraticCurveTo(x, y + H, x, y + H - R);
  s.lineTo(x, y + R).quadraticCurveTo(x, y, x + R, y);
  return s;
}

/** Groups: 0 front (address side), 1 back (flap side), 2 paper edge. */
export function envelopeGeometry() {
  const shape = roundedRect();
  const face = () => {
    const g = new THREE.ShapeGeometry(shape, 4);
    const p = g.attributes.position;
    const uv = g.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / W + 0.5, p.getY(i) / H + 0.5);
    return g;
  };
  const front = face().translate(0, 0, D / 2);
  const back = face().rotateY(Math.PI).translate(0, 0, -D / 2);
  const edge = new THREE.ExtrudeGeometry(shape, { depth: D * 0.9, bevelEnabled: false, curveSegments: 4 }).translate(0, 0, -D * 0.45);
  const geos = [front, back, edge].map((g) => (g.index ? g.toNonIndexed() : g));
  return mergeGeometries(geos, true)!;
}

function canvas(draw: (c: CanvasRenderingContext2D, w: number, h: number) => void) {
  const el = document.createElement("canvas");
  el.width = 1024;
  el.height = Math.round((1024 * H) / W);
  const c = el.getContext("2d")!;
  draw(c, el.width, el.height);
  const t = new THREE.CanvasTexture(el);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Greyscale so each instance can be tinted to its own paper colour. */
export function frontTexture() {
  return canvas((c, w, h) => {
    c.fillStyle = "#f4f4f4";
    c.fillRect(0, 0, w, h);
    c.fillStyle = "#2b2b2b";
    const line = (x: number, y: number, len: number, t = 13) => {
      c.beginPath();
      c.roundRect(x, y, len, t, 6);
      c.fill();
    };
    line(70, 74, 170);
    line(70, 104, 120);
    c.globalAlpha = 0.9;
    line(430, 372, 330, 18);
    line(430, 418, 250, 18);
    line(430, 464, 290, 18);
    c.globalAlpha = 1;
    // stamp with perforated edge
    const [sx, sy, sw, sh] = [818, 58, 142, 170];
    c.fillRect(sx, sy, sw, sh);
    c.fillStyle = "#f4f4f4";
    for (let x = 0; x <= sw; x += 15.8) [sy, sy + sh].forEach((y) => (c.beginPath(), c.arc(sx + x, y, 5, 0, 7), c.fill()));
    for (let y = 0; y <= sh; y += 15.5) [sx, sx + sw].forEach((x) => (c.beginPath(), c.arc(x, sy + y, 5, 0, 7), c.fill()));
    c.save();
    c.translate(sx + 27, sy + 41);
    c.scale(88 / 512, 88 / 512);
    [MARK.top, MARK.body, MARK.bottom].forEach((d) => c.fill(new Path2D(d)));
    c.restore();
    // postmark
    c.strokeStyle = "#2b2b2b";
    c.lineWidth = 5;
    [70, 48].forEach((r) => (c.beginPath(), c.arc(690, 146, r, 0, 7), c.stroke()));
    for (let i = 0; i < 4; i++) {
      c.beginPath();
      for (let x = 0; x <= 170; x += 4) c.lineTo(762 + x, 110 + i * 24 + Math.sin(x / 9) * 5);
      c.stroke();
    }
    c.textAlign = "left";
  });
}

export function backTexture() {
  return canvas((c, w, h) => {
    c.fillStyle = "#e9e9e9";
    c.fillRect(0, 0, w, h);
    const flap = (pts: [number, number][], fill: string) => {
      c.beginPath();
      pts.forEach(([x, y]) => c.lineTo(x * w, y * h));
      c.closePath();
      c.shadowColor = "rgba(0,0,0,.42)";
      c.shadowBlur = 16;
      c.fillStyle = fill;
      c.fill();
    };
    flap([[-0.1, -0.1], [0.47, 0.5], [-0.1, 1.1]], "#ededed");
    flap([[1.1, -0.1], [0.53, 0.5], [1.1, 1.1]], "#ededed");
    flap([[-0.06, 1.1], [0.46, 0.47], [0.54, 0.47], [1.06, 1.1]], "#f1f1f1");
    flap([[-0.06, -0.1], [0.455, 0.57], [0.545, 0.57], [1.06, -0.1]], "#fafafa");
  });
}
