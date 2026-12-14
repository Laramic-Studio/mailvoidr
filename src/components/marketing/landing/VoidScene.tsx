import { useMemo, useRef } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Bloom, EffectComposer, ToneMapping, Vignette } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { voidState } from "./voidState";

/*
 * "The void": a ray-traced Schwarzschild black hole. Every pixel's light ray is
 * integrated through curved spacetime, so the accretion disk is gravitationally
 * lensed (its far side arcs over and under the shadow), a photon ring forms on
 * its own, and the disk is Doppler-beamed (the approaching side is brighter and
 * hotter). 
 * Scroll (voidState.progress) dives the camera in and spins the disk up.
 */

/** Schwarzschild radius in scene units. ISCO = 3 rs. */
const RS = 0.34;

const holeVertex = /* glsl */ `
  uniform mat4 uInvProj;
  uniform mat4 uCamWorld;
  varying vec3 vDir;
  void main() {
    vec4 v = uInvProj * vec4(position.xy, 1.0, 1.0);
    vDir = (uCamWorld * vec4(v.xyz / v.w, 0.0)).xyz;
    gl_Position = vec4(position.xy, 0.0, 1.0);
  }
`;

const holeFragment = /* glsl */ `
  precision highp float;
  uniform vec3 uCamLocal;   // camera position in hole space, units of rs
  uniform mat3 uToLocal;    // world -> hole-space rotation
  uniform float uTime;
  uniform float uIntro;
  varying vec3 vDir;

  const float R_IN = 3.0;    // ISCO
  const float R_OUT = 9.5;
  const float R_BOUND = 12.5;
  const int MAX_STEPS = 280;

  float hash13(vec3 p) {
    p = fract(p * 0.1031);
    p += dot(p, p.zyx + 31.32);
    return fract((p.x + p.y) * p.z);
  }
  vec3 hash33(vec3 p) {
    p = fract(p * vec3(0.1031, 0.1030, 0.0973));
    p += dot(p, p.yxz + 33.33);
    return fract((p.xxy + p.yxx) * p.zyx);
  }
  float vnoise(vec3 p) {
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash13(i), hash13(i + vec3(1, 0, 0)), f.x),
          mix(hash13(i + vec3(0, 1, 0)), hash13(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash13(i + vec3(0, 0, 1)), hash13(i + vec3(1, 0, 1)), f.x),
          mix(hash13(i + vec3(0, 1, 1)), hash13(i + vec3(1, 1, 1)), f.x), f.y),
      f.z);
  }
  float fbm(vec3 p) {
    float a = 0.5;
    float s = 0.0;
    for (int i = 0; i < 4; i++) {
      s += a * vnoise(p);
      p = p * 2.07 + vec3(1.7, 9.2, 3.1);
      a *= 0.5;
    }
    return s;
  }

  vec3 starField(vec3 d) {
    vec3 c = vec3(0.0);
    for (int l = 0; l < 2; l++) {
      float scale = l == 0 ? 120.0 : 300.0;
      vec3 p = d * scale;
      vec3 id = floor(p);
      float h = hash13(id);
      float threshold = l == 0 ? 0.988 : 0.975;
      if (h > threshold) {
        vec3 off = hash33(id) * 0.7 + 0.15;
        float dist = length(fract(p) - off);
        float b = smoothstep(0.14, 0.0, dist) * (h - threshold) / (1.0 - threshold);
        vec3 tint = mix(vec3(0.72, 0.9, 1.0), vec3(1.0, 0.93, 0.85), hash13(id + 7.0));
        c += tint * b * (l == 0 ? 1.6 : 0.7);
      }
    }
    // Faint haze so the lensing of the background reads, not just the stars.
    c += vec3(0.02, 0.06, 0.045) * pow(fbm(d * 3.0), 3.0);
    return c;
  }

  // Blackbody-style ramp in brand hues: deep green -> brand green -> mint -> white.
  vec3 heatColor(float t) {
    vec3 c0 = vec3(0.01, 0.10, 0.05);
    vec3 c1 = vec3(0.05, 0.55, 0.30);
    vec3 c2 = vec3(0.45, 1.00, 0.72);
    vec3 c3 = vec3(1.00, 1.00, 0.97);
    t = clamp(t, 0.0, 1.6);
    if (t < 0.5) return mix(c0, c1, t / 0.5);
    if (t < 1.0) return mix(c1, c2, (t - 0.5) / 0.5);
    return mix(c2, c3, clamp((t - 1.0) / 0.6, 0.0, 1.0));
  }

  // Gas turbulence advected with Keplerian rotation. Two time-offset layers are
  // cross-faded so the differential shear never winds up into noise.
  float diskDensity(float r, float phi) {
    const float P = 7.0;
    float omega = 4.0 * pow(r, -1.5);
    float lr = log(r) * 16.0;
    float total = 0.0;
    for (int i = 0; i < 2; i++) {
      float t = mod(uTime + float(i) * 0.5 * P, P);
      float w = 1.0 - abs(2.0 * t / P - 1.0);
      float a = phi - omega * t + float(i) * 2.1;
      vec3 q = vec3(cos(a) * 5.0, sin(a) * 5.0, lr);
      // Broad clumps, warped so the streaks don't read as clean contour lines.
      vec3 warp = vec3(fbm(q * 0.7 + 4.0), fbm(q * 0.7 + 9.0), 0.0) * 1.6;
      float n = fbm(q + warp + float(i) * 17.0);
      n += 0.35 * (fbm(q * vec3(2.2, 2.2, 3.0) + warp * 2.0) - 0.5);
      total += w * n;
    }
    return total;
  }

  vec4 shadeDisk(vec3 p, vec3 dir) {
    float r = length(p.xz);
    if (r < R_IN * 0.92 || r > R_OUT) return vec4(0.0);
    // Novikov–Thorne-like temperature: zero at the ISCO, peaks near 4 rs.
    float rr = max(r, R_IN);
    float temp = pow(pow(rr, -3.0) * max(1.0 - sqrt(R_IN / rr), 0.0), 0.25) / 0.214;
    // Circular orbit speed seen by a static observer, then Doppler + gravitational shift.
    float beta = sqrt(0.5 / (rr - 1.0));
    vec3 v = normalize(vec3(-p.z, 0.0, p.x));
    float gamma = inversesqrt(1.0 - beta * beta);
    float cosTheta = dot(v, -normalize(dir));
    float g = sqrt(1.0 - 1.0 / rr) / (gamma * (1.0 - beta * cosTheta));
    float phi = atan(p.z, p.x);
    float dens = diskDensity(r, phi);
    float edge = smoothstep(R_IN * 0.92, R_IN * 1.1, r) * pow(1.0 - smoothstep(R_IN * 1.2, R_OUT, r), 1.6);
    float density = edge * clamp(pow(dens * 1.5, 1.7), 0.0, 1.5);
    float tObs = temp * g;
    vec3 col = heatColor(tObs * (0.7 + 0.45 * dens)) * pow(g, 3.0) * (0.15 + 1.1 * temp) * density;
    float alpha = clamp(density * 0.9, 0.0, 0.97);
    return vec4(col * 1.6, alpha);
  }

  void main() {
    vec3 rd = normalize(uToLocal * normalize(vDir));
    vec3 ro = uCamLocal;
    vec3 col = vec3(0.0);
    float alpha = 0.0;

    // Skip rays that never enter the region where lensing / the disk matter.
    float b = dot(ro, rd);
    float c = dot(ro, ro) - R_BOUND * R_BOUND;
    float disc = b * b - c;
    if (c > 0.0 && (disc < 0.0 || b > 0.0)) {
      gl_FragColor = vec4(starField(rd), 1.0);
      return;
    }
    if (c > 0.0) ro += rd * (-b - sqrt(disc));

    vec3 pos = ro;
    vec3 vel = rd;
    vec3 hv = cross(pos, vel);
    float h2 = dot(hv, hv);
    bool captured = false;
    float intro = smoothstep(0.0, 1.0, uIntro);

    for (int i = 0; i < MAX_STEPS; i++) {
      float r2 = dot(pos, pos);
      float r = sqrt(r2);
      if (r < 1.0) { captured = true; break; }
      if (r > R_BOUND + 0.5 && dot(pos, vel) > 0.0) break;
      if (alpha > 0.985) break;

      float dt = clamp(0.11 * (r - 0.85), 0.012, 0.7);
      // Photon geodesic in Schwarzschild spacetime (rs = 1): a = -1.5 h^2 r / |r|^5.
      vec3 acc = -1.5 * h2 * pos / (r2 * r2 * r);
      vec3 prev = pos;
      vel += acc * dt;
      pos += vel * dt;

      if (prev.y * pos.y < 0.0) {
        vec3 hit = mix(prev, pos, prev.y / (prev.y - pos.y));
        vec4 d = shadeDisk(hit, vel);
        d.a *= intro;
        col += (1.0 - alpha) * d.rgb * intro;
        alpha += (1.0 - alpha) * d.a;
      }
    }

    if (!captured) col += (1.0 - alpha) * starField(normalize(vel));
    gl_FragColor = vec4(col, 1.0);
  }
`;

function BlackHole() {
  const meshRef = useRef<THREE.Mesh>(null);
  const camera = useThree((s) => s.camera);
  const scratch = useMemo(() => ({ inv: new THREE.Matrix4(), rot: new THREE.Matrix3(), cam: new THREE.Vector3() }), []);
  const uniforms = useMemo(
    () => ({
      uInvProj: { value: new THREE.Matrix4() },
      uCamWorld: { value: new THREE.Matrix4() },
      uCamLocal: { value: new THREE.Vector3() },
      uToLocal: { value: new THREE.Matrix3() },
      uTime: { value: 0 },
      uIntro: { value: 0 },
    }),
    [],
  );

  useFrame((_, delta) => {
    const mesh = meshRef.current;
    const parent = mesh?.parent;
    if (!mesh || !parent) return;
    camera.updateMatrixWorld();
    parent.updateWorldMatrix(true, false);
    const { inv, rot, cam } = scratch;
    inv.copy(parent.matrixWorld).invert();
    cam.copy(camera.position).applyMatrix4(inv).divideScalar(RS);
    rot.setFromMatrix4(inv);

    const u = mesh.material instanceof THREE.ShaderMaterial ? mesh.material.uniforms : uniforms;
    u.uInvProj.value.copy(camera.projectionMatrixInverse);
    u.uCamWorld.value.copy(camera.matrixWorld);
    u.uCamLocal.value.copy(cam);
    u.uToLocal.value.copy(rot);
    // Disk spins up as you scroll into it.
    u.uTime.value += delta * (1 + voidState.progress * 3.5);
    u.uIntro.value = Math.min(1, u.uIntro.value + delta * 0.45);
  });

  return (
    <mesh ref={meshRef} frustumCulled={false} renderOrder={-1}>
      <planeGeometry args={[2, 2]} />
      <shaderMaterial
        vertexShader={holeVertex}
        fragmentShader={holeFragment}
        uniforms={uniforms}
        depthTest={false}
        depthWrite={false}
      />
    </mesh>
  );
}

function CameraRig() {
  const camera = useThree((s) => s.camera);
  const target = useMemo(() => new THREE.Vector3(), []);
  useFrame((state, delta) => {
    const p = voidState.progress;
    const px = state.pointer.x;
    const py = state.pointer.y;
    const z = THREE.MathUtils.lerp(10.5, 3.2, p * p);
    camera.position.x = THREE.MathUtils.damp(camera.position.x, px * 0.9, 2.5, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.6 + py * 0.5 - p * 1.2, 2.5, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, z, 3, delta);
    camera.lookAt(target);
  });
  return null;
}

function Void() {
  const groupRef = useRef<THREE.Group>(null);
  const viewport = useThree((s) => s.viewport);
  // Keep the hole clear of the headline: sit it in the right ~third of the frame.
  const offsetX = THREE.MathUtils.clamp(viewport.width * 0.25, 2.2, 3.7);
  useFrame((_, delta) => {
    const g = groupRef.current;
    if (!g) return;
    // Drift toward center as the camera dives in.
    g.position.x = THREE.MathUtils.damp(g.position.x, offsetX * (1 - voidState.progress * 0.8), 3, delta);
    g.rotation.z = THREE.MathUtils.damp(g.rotation.z, -0.32 + voidState.progress * 0.25, 3, delta);
  });
  return (
    <group ref={groupRef} rotation={[0.18, 0, -0.32]} position={[offsetX, -0.15, 0]}>
      <BlackHole />
    </group>
  );
}

export default function VoidScene({ active }: { active: boolean }) {
  return (
    <Canvas
      dpr={[1, 1.5]}
      frameloop={active ? "always" : "never"}
      camera={{ position: [0, 1.6, 10.5], fov: 42, near: 0.1, far: 200 }}
      gl={{ antialias: false, alpha: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <CameraRig />
      <Void />
      <EffectComposer multisampling={0}>
        <Bloom mipmapBlur intensity={0.9} luminanceThreshold={0.35} luminanceSmoothing={0.4} radius={0.7} />
        <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
        <Vignette eskil={false} offset={0.2} darkness={0.85} />
      </EffectComposer>
    </Canvas>
  );
}
