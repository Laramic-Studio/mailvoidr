import { Envelope, Line, Scene, Shape, Tag, rect } from '@/components/empty-art/iso';

const READERS = [[-46, -34], [46, -34], [-46, 34], [46, 34]] as const;

/** One letter in the middle, with a copy on its way to every reader. */
export function NewsletterDrawing() {
  return (
    <Scene>
      <g transform="translate(0 14)">
        <Shape points={rect(132, 104)} />
        {READERS.map(([x, y]) => (
          <g key={`${x},${y}`}>
            <Line accent flow points={[[0, 0, 48], [x, y, 48], [x, y, 6]]} />
            <Shape points={rect(28, 22, 4, x, y)} />
          </g>
        ))}
        <g className="iso-float">
          <Envelope z={50} w={62} d={44} />
          <Tag point={[31, -22, 50]} by={[14, -14]} text="your newsletter" />
        </g>
      </g>
    </Scene>
  );
}
