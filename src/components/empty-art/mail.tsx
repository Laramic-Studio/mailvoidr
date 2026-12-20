import { Block, Cross, Dot, Envelope, Line, Posts, rect, Scene, Shape, type Point } from './iso';

const BASE = rect(96, 72);

/** No sends: the envelope waits above its launch pad. */
export function SendArt() {
  return (
    <Scene>
      <Shape points={BASE} />
      <Shape faint points={rect(96, 72, 14)} />
      <Posts from={BASE} to={rect(96, 72, 14)} />
      <Cross point={[0, 0, 14]} />
      <Line accent flow points={[[0, 0, 14], [0, 0, 50]]} />
      <g className="iso-float">
        <Envelope z={50} />
        <Line accent dashed points={[[0, 0, 52], [0, 0, 84]]} />
        <Dot point={[0, 0, 84]} />
      </g>
    </Scene>
  );
}

/** Nothing received: an open tray with room for the first letter. */
export function InboxArt() {
  const floor = rect(100, 78);
  const rim = rect(100, 78, 26);
  return (
    <Scene>
      <Shape points={floor} />
      <Shape shaded points={[floor[0], floor[1], rim[1], rim[0]]} />
      <Shape shaded points={[floor[0], floor[3], rim[3], rim[0]]} />
      <Cross point={[0, 0, 0]} />
      <Line accent flow points={[[0, 0, 56], [0, 0, 2]]} />
      <g className="iso-float">
        <Envelope z={58} w={58} d={40} />
      </g>
      <Posts from={floor} to={rim} />
      <Line points={[rim[1], rim[2], rim[3]]} />
    </Scene>
  );
}

const SCATTER: Point[] = [[-40, -22, 22], [-22, 12, 22], [-34, 26, 22], [-8, -26, 22], [14, -14, 22], [32, -26, 22], [40, 8, 22], [20, 24, 22], [-2, 30, 22], [-18, -8, 22], [30, 30, 22], [4, 8, 22]];

/** Nothing matches: the pin found an empty spot among the dots. */
export function SearchArt() {
  const top = rect(104, 80, 22);
  return (
    <Scene>
      <Shape points={rect(104, 80)} />
      <Posts from={rect(104, 80)} to={top} />
      <Shape faint points={top} />
      {SCATTER.map((p) => (
        <Dot key={p.join()} muted point={p} />
      ))}
      <Cross point={[14, 6, 22]} />
      <Line accent flow points={[[14, 6, 80], [14, 6, 22]]} />
      <g className="iso-float">
        <Dot point={[14, 6, 82]} />
      </g>
    </Scene>
  );
}

/** No webhooks: an event leaves one box, and nothing is there to catch it. */
export function WebhookArt() {
  return (
    <Scene>
      <Line accent flow points={[[-42, 42, 34], [-42, 42, 66], [42, -42, 66], [42, -42, 28]]} />
      <Block x={-42} y={42} w={44} d={44} h={32} />
      <Block dashed x={42} y={-42} w={44} d={44} h={22} />
      <g className="iso-float">
        <Dot point={[0, 0, 66]} />
      </g>
    </Scene>
  );
}

/** Something broke on the way: the line between two boxes is cut. */
export function BrokenArt() {
  return (
    <Scene>
      <Block x={-42} y={42} w={44} d={44} h={28} />
      <Block x={42} y={-42} w={44} d={44} h={28} />
      <Line accent points={[[-42, 42, 28], [-42, 42, 60], [-12, 12, 60]]} />
      <Line accent points={[[42, -42, 28], [42, -42, 60], [12, -12, 60]]} />
      <Cross point={[0, 0, 60]} />
    </Scene>
  );
}
