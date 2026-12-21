import { Block, Line, rect, Scene, Shape, Tag, type Point } from "@/components/empty-art/iso";

const ROWS = [-16, -6, 4, 14];

/** A spreadsheet of subscribers, flowing into an audience. */
export function ImportDrawing() {
  return (
    <Scene>
      <g transform="translate(0 12)">
        <Shape points={rect(132, 100)} />
        {[4, 9, 14].map((z) => (
          <Shape key={z} faint={z < 14} points={rect(46, 60, z, -34, 0)} />
        ))}
        {ROWS.map((y) => (
          <Line key={y} faint points={[[-52, y, 14], [-20, y, 14]]} />
        ))}
        <Line accent flow points={[[-18, 0, 14], [8, 0, 14], [8, 0, 6]]} />
        <Shape points={rect(50, 64, 4, 34, 0)} />
        {[-18, 0, 18].map((y, i) => (
          <Block key={y} x={34} y={y} w={10} d={10} h={[22, 16, 12][i]} z={4} />
        ))}
        <Tag point={[-34, -30, 14]} by={[-16, -16]} text="subscribers.csv" />
        <Tag point={[59, -24, 4]} by={[12, -12]} text="your audience" />
      </g>
    </Scene>
  );
}

/** A face of the standing card at depth y, from z0 to z1 across x0..x1. */
const face = (x0: number, x1: number, z0: number, z1: number, y = -16): Point[] => [
  [x0, y, z0],
  [x1, y, z0],
  [x1, y, z1],
  [x0, y, z1],
];

/** A signup form on a page, and a new reader joining the list. */
export function FormDrawing() {
  return (
    <Scene>
      <g transform="translate(0 16)">
        <Shape points={rect(132, 100)} />
        <Shape shaded points={[[-46, -22, 0], [46, -22, 0], [46, -22, 82], [-46, -22, 82]]} />
        <Shape points={face(-46, 46, 0, 82)} />
        <Shape faint points={face(-36, 36, 60, 68)} />
        <Shape faint points={face(-36, 36, 46, 54)} />
        <Shape accent points={face(-36, 4, 28, 38)} />
        <Line accent flow points={[[-16, -16, 28], [-16, 24, 28], [-16, 24, 4]]} />
        <Shape points={rect(30, 24, 4, -16, 30)} />
        <Tag point={[-36, -16, 33]} by={[-16, -8]} text="Subscribe" />
        <Tag point={[-2, 42, 4]} by={[18, 10]} text="joined" />
      </g>
    </Scene>
  );
}
