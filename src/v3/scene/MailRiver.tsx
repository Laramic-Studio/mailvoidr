import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { backTexture, envelopeGeometry, frontTexture } from "./envelopeGeometry";

export type Formation = "river" | "ring" | "stacks";

const PALETTE = { mint: "#3ecf8e", paper: "#eef3ef", pine: "#17513a", deep: "#1d2a24" };

const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/** Mail pours in from deep right, loops once past the viewer and leaves top right. */
const RIVER = new THREE.CatmullRomCurve3(
  [V(15, -7.5, -16), V(8, -5.5, -7), V(1.2, -4.4, -1.5), V(-0.6, -1.2, 0.2), V(3, 1.9, -0.6), V(7.2, 1.1, -0.2), V(7.4, -2.2, 1.2), V(4.4, -2.9, 1.4), V(3.4, 0.2, -2.6), V(7, 4.2, -5), V(16, 8.5, -10)],
  false,
  "catmullrom",
  0.5,
);
const RING = new THREE.CatmullRomCurve3(
  Array.from({ length: 12 }, (_, i) => {
    const a = (i / 12) * Math.PI * 2;
    return V(Math.cos(a) * 5, Math.sin(a) * 4.1, Math.sin(a * 2) * 0.9);
  }),
  true,
);

function Mail({ formation, count, still }: { formation: Formation; count: number; still: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const { size, camera } = useThree();
  const pointer = useRef({ x: 0, y: 0 });
  const time = useRef(0);

  const { geo, mats } = useMemo(() => {
    const std = (map: THREE.Texture | null, rough = 0.78) => new THREE.MeshStandardMaterial({ map, roughness: rough, metalness: 0 });
    return { geo: envelopeGeometry(), mats: [std(frontTexture()), std(backTexture()), std(null, 0.9)] };
  }, []);
  useEffect(
    () => () => {
      geo.dispose();
      mats.forEach((m) => {
        m.map?.dispose();
        m.dispose();
      });
    },
    [geo, mats],
  );

  const seeds = useMemo(() => Array.from({ length: count }, (_, i) => ((Math.sin(i * 127.1) * 43758.5453) % 1 + 1) % 1), [count]);
  const curve = formation === "ring" ? RING : RIVER;
  // Even spacing is baked once; sampling a curve per envelope per frame is the expensive part.
  const samples = useMemo(() => {
    if (formation === "stacks") return null;
    const n = 600;
    return { n, pts: curve.getSpacedPoints(n), tans: Array.from({ length: n + 1 }, (_, i) => curve.getTangentAt(i / n)) };
  }, [curve, formation]);

  useEffect(() => {
    const mesh = ref.current!;
    const c = new THREE.Color();
    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      const name = formation === "stacks" ? (s > 0.9 ? "mint" : s > 0.5 ? "paper" : s > 0.25 ? "pine" : "deep") : s > 0.8 ? "paper" : s > 0.3 ? "mint" : s > 0.1 ? "pine" : "deep";
      c.set(PALETTE[name as keyof typeof PALETTE]).multiplyScalar(0.86 + seeds[(i * 7) % count] * 0.2);
      mesh.setColorAt(i, c);
    }
    mesh.instanceColor!.needsUpdate = true;
  }, [count, formation, seeds]);

  useEffect(() => {
    const on = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", on, { passive: true });
    return () => window.removeEventListener("pointermove", on);
  }, []);

  const tmp = useMemo(() => ({ o: new THREE.Object3D(), m: new THREE.Matrix4(), x: V(0, 0, 0), y: V(0, 0, 0), up: V(0, 1, 0), q: new THREE.Quaternion(), e: new THREE.Euler() }), []);

  useFrame((_, dt) => {
    const mesh = ref.current!;
    if (!still) time.current += Math.min(dt, 0.05);
    const t = time.current;
    const { o, m, x, y, up, q, e } = tmp;

    for (let i = 0; i < count; i++) {
      const s = seeds[i];
      if (!samples) {
        // Sorted bundles: columns of flat envelopes at different heights.
        const cols = 11;
        const col = i % cols;
        const row = Math.floor(i / cols);
        const cx = (col % 4) * 2.75 - 2.2 + (Math.floor(col / 4) % 2) * 0.7;
        const cz = -Math.floor(col / 4) * 2.1;
        const cap = Math.floor((0.35 + seeds[col * 3] * 0.65) * (count / cols));
        const drop = still ? 1 : Math.min(1, Math.max(0, t * 1.4 - row * 0.022 - col * 0.06));
        const eased = 1 - Math.pow(1 - drop, 4);
        o.position.set(cx + (s - 0.5) * 0.12, -4.4 + row * 0.085 + (1 - eased) * 9, cz + (seeds[(i * 3) % count] - 0.5) * 0.1);
        o.rotation.set(-Math.PI / 2, 0, (s - 0.5) * 0.16 + (col % 3) * 0.06 - 0.06);
        o.scale.setScalar(row < cap ? 1 : 0.0001);
      } else {
        const u = (i / count + t * 0.0075) % 1;
        const f = u * samples.n;
        const i0 = Math.floor(f);
        const i1 = Math.min(i0 + 1, samples.n);
        const k = f - i0;
        o.position.lerpVectors(samples.pts[i0], samples.pts[i1], k);
        const tan = samples.tans[i0];
        x.crossVectors(up, tan).normalize();
        y.crossVectors(tan, x).normalize();
        m.makeBasis(x, y, tan);
        o.quaternion.setFromRotationMatrix(m);
        // Lean each envelope back so faces catch the light, then run a slow ripple down the line.
        const ripple = Math.sin(u * 34 - t * 0.9);
        e.set(-0.62 + ripple * 0.16, 0.34 + Math.sin(u * 19 + t * 0.4) * 0.2, (s - 0.5) * 0.1);
        o.quaternion.multiply(q.setFromEuler(e));
        const edge = formation === "ring" ? 1 : Math.min(1, u * 14, (1 - u) * 14);
        o.scale.setScalar(0.92 * edge);
      }
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    const g = group.current!;
    const ease = 1 - Math.exp(-dt * 3);
    const scroll = Math.min(1, window.scrollY / window.innerHeight);
    g.rotation.y += (pointer.current.x * 0.07 + scroll * 0.25 - g.rotation.y) * ease;
    g.rotation.x += (pointer.current.y * 0.04 - scroll * 0.18 - g.rotation.x) * ease;

    const narrow = size.width < 768;
    const targetZ = formation === "stacks" ? 12 : narrow ? 17 : 11.5;
    camera.position.z = targetZ;
  });

  const narrow = size.width < 768;
  const pos: [number, number, number] = formation === "river" ? (narrow ? [-3.4, 2.6, 0] : [0, 0.4, 0]) : formation === "ring" ? (narrow ? [0, 3.2, -3] : [4.6, 0, 0]) : narrow ? [-1.2, -1.5, -4] : [1.8, 0, 0];

  return (
    <group position={pos}>
      <group ref={group}>
        <instancedMesh ref={ref} args={[geo, mats as unknown as THREE.Material, count]} castShadow receiveShadow frustumCulled={false} />
      </group>
    </group>
  );
}

export default function MailRiver({ formation = "river", className }: { formation?: Formation; className?: string }) {
  const host = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);
  const [still] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  const [small] = useState(() => window.innerWidth < 768);
  const [ok] = useState(() => {
    try {
      return Boolean(document.createElement("canvas").getContext("webgl2"));
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    if (host.current) io.observe(host.current);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={host} aria-hidden className={className}>
      {ok ? (
        <Canvas
          shadows="percentage"
          dpr={[1, small ? 1.5 : 1.75]}
          frameloop={!visible ? "never" : still ? "demand" : "always"}
          camera={{ fov: 38, position: [0, 0, 11.5], near: 0.1, far: 60 }}
          gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
          style={{ pointerEvents: "none" }}
        >
          <fog attach="fog" args={["#0c0f0d", 11, 27]} />
          <ambientLight intensity={0.9} color="#dcefe5" />
          <directionalLight
            position={[-5, 9, 9]}
            intensity={3.1}
            color="#fffdf6"
            castShadow
            shadow-mapSize={[2048, 2048]}
            shadow-bias={-0.0006}
            shadow-normalBias={0.02}
            shadow-camera-left={-12}
            shadow-camera-right={12}
            shadow-camera-top={10}
            shadow-camera-bottom={-10}
            shadow-camera-far={40}
          />
          <directionalLight position={[2, -6, 8]} intensity={1.7} color="#e9fff4" />
          <directionalLight position={[9, -3, -4]} intensity={1.2} color="#3ecf8e" />
          <Mail formation={formation} count={formation === "stacks" ? 660 : formation === "ring" ? 120 : small ? 130 : 190} still={still} />
        </Canvas>
      ) : null}
    </div>
  );
}
