import { Block, Cross, Dot, Line, Posts, rect, Scene, Shape, type Point } from './iso';

/** No keys or no access: a door, shut, with a lit handle. */
export function DoorArt() {
  const door: Point[] = [[-30, 20, 0], [34, 20, 0], [34, 20, 96], [-30, 20, 96]];
  return (
    <Scene>
      <g transform="translate(-5 24) scale(0.86)">
        <Shape faint points={[[-30, 20, 0], [34, 20, 0], [34, -40, 0], [-30, -40, 0]]} />
        <Line faint dashed points={[[-30, 20, 96], [-30, -34, 96], [-30, -34, 0]]} />
        <Shape points={door} />
        <Line faint points={[[-20, 20, 12], [24, 20, 12], [24, 20, 84], [-20, 20, 84], [-20, 20, 12]]} />
        <Dot point={[17, 20, 46]} />
      </g>
    </Scene>
  );
}

/** No domains: records stacked and tied together, the top one ready to sign. */
export function DomainArt() {
  const levels = [0, 24, 48];
  return (
    <Scene>
      <g transform="translate(0 8)">
        {levels.map((z, i) => (
          <g key={z}>
            {i > 0 && <Posts from={rect(98, 74, levels[i - 1])} to={rect(98, 74, z)} />}
            <Shape faint={i === 1} points={rect(98, 74, z)} />
          </g>
        ))}
        {[-6, 0, 6].map((o) => (
          <Line key={o} accent points={[[o, 37, 48], [o, 40, 46], [o, 40, 4], [o, 37, 0]]} />
        ))}
        <Line points={[[-30, -18, 48], [6, -18, 48]]} faint />
        <Line points={[[-30, -6, 48], [20, -6, 48]]} faint />
        <Line accent points={[[14, 14, 48], [24, 14, 48], [24, -6, 48]]} />
      </g>
    </Scene>
  );
}

const SEATS = [[-28, -16], [-28, 20], [24, 20]] as const;

function Person({ x, y }: { x: number; y: number }) {
  return (
    <>
      <Line points={[[x, y, 0], [x, y, 24]]} />
      <Shape points={rect(16, 16, 24, x, y)} />
    </>
  );
}

/** Nobody yet: a table with one seat still open. */
export function TeamArt() {
  return (
    <Scene>
      <Shape points={rect(108, 84)} />
      <Shape faint points={rect(90, 66)} />
      <Cross point={[24, -16, 0]} />
      <Line accent flow points={[[24, -16, 46], [24, -16, 0]]} />
      {SEATS.map(([x, y]) => (
        <Person key={`${x}${y}`} x={x} y={y} />
      ))}
      <g className="iso-float">
        <Dot point={[24, -16, 50]} />
      </g>
    </Scene>
  );
}

/** No numbers yet: a few bars, and the outline of the next one. */
export function ChartArt() {
  return (
    <Scene>
      <Shape faint points={rect(132, 44)} />
      <Block x={-48} w={20} d={26} h={16} />
      <Block x={-16} w={20} d={26} h={30} />
      <Block x={16} w={20} d={26} h={46} />
      <Block dashed x={48} w={20} d={26} h={64} />
      <Dot point={[48, 0, 64]} />
    </Scene>
  );
}

const sheet = (y: number, lift = 0): Point[] => [[-36, y, lift], [32, y, lift], [32, y, lift + 78], [-36, y, lift + 78]];

/** No pages yet: sheets standing in a row, the next one still blank. */
export function PagesArt() {
  return (
    <Scene>
      <g transform="translate(0 22)">
        <Shape faint points={sheet(-34)} />
        <Shape faint points={sheet(-8)} />
        <Shape points={sheet(18)} />
        <Line points={[[-24, 18, 62], [2, 18, 62]]} />
        <Line faint points={[[-24, 18, 48], [20, 18, 48]]} />
        <Line faint points={[[-24, 18, 38], [12, 18, 38]]} />
        <Line accent points={[[-24, 18, 14], [-4, 18, 14], [-4, 18, 24], [-24, 18, 24], [-24, 18, 14]]} />
      </g>
    </Scene>
  );
}

/** Nothing recorded: an open ledger waiting for its first line. */
export function ActivityArt() {
  const page = rect(84, 104, 12);
  return (
    <Scene>
      <Shape points={rect(84, 104)} />
      <Posts from={rect(84, 104)} to={page} />
      <Shape points={page} />
      {[-34, -14, 6, 26].map((y, i) => (
        <g key={y}>
          {i === 0 ? <Dot point={[-28, y, 12]} /> : <Dot muted point={[-28, y, 12]} />}
          <Line accent={i === 0} flow={i === 0} faint={i > 0} points={[[-16, y, 12], [i % 2 ? 18 : 30, y, 12]]} />
        </g>
      ))}
    </Scene>
  );
}
