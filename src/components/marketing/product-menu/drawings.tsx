import { Block, Dot, Envelope, Line, Posts, rect, Scene, Shape, Tag, type Point } from '@/components/empty-art/iso';

/** A request goes in at the bottom, and the email lifts off. */
export function SendDrawing() {
  const base = rect(112, 84);
  const top = rect(112, 84, 14);
  return (
    <Scene>
      <g transform="translate(0 10)">
        <Shape points={base} />
        <Posts from={base} to={top} />
        <Shape points={top} />
        <Shape faint points={rect(94, 66, 14)} />
        {[-22, -12, 12, 22].map((y, i) => (
          <Line key={y} faint points={[[-38, y, 14], [[10, 28, 34, -4][i], y, 14]]} />
        ))}
        <Line accent flow points={[[0, 0, 14], [0, 0, 54]]} />
        <Tag point={[-47, 33, 14]} by={[-18, 26]} text="POST /mail/send" />
        <g className="iso-float">
          <Envelope z={54} w={72} d={50} />
          <Tag point={[36, -25, 54]} by={[14, -16]} text="202 queued" />
        </g>
      </g>
    </Scene>
  );
}

/** Test letters land in a tray and stay there. */
export function SandboxDrawing() {
  const floor = rect(112, 88);
  const rim = rect(112, 88, 24);
  return (
    <Scene>
      <g transform="translate(0 6)">
        <Shape points={floor} />
        <Shape shaded points={[floor[0], floor[1], rim[1], rim[0]]} />
        <Shape shaded points={[floor[0], floor[3], rim[3], rim[0]]} />
        <Envelope z={4} w={74} d={52} />
        <Envelope z={12} w={74} d={52} />
        <Line accent flow points={[[0, 0, 56], [0, 0, 14]]} />
        <Shape shaded points={[floor[3], floor[2], rim[2], rim[3]]} />
        <Shape points={[floor[1], floor[2], rim[2], rim[1]]} />
        <Tag point={[-40, 44, 12]} by={[-12, 26]} text="never delivered" />
        <g className="iso-float">
          <Envelope z={58} w={66} d={46} />
          <Tag point={[33, -23, 58]} by={[10, -12]} text="mailvoidr_test_…" />
        </g>
      </g>
    </Scene>
  );
}

/** Three DNS records stacked under one verified domain. */
export function DomainDrawing() {
  const levels = [0, 22, 44];
  return (
    <Scene>
      <g transform="translate(0 10)">
        {levels.map((z, i) => (
          <g key={z}>
            {i > 0 && <Posts from={rect(104, 80, levels[i - 1])} to={rect(104, 80, z)} />}
            <Shape points={rect(104, 80, z)} />
          </g>
        ))}
        <Shape faint points={rect(86, 62, 44)} />
        <Line accent points={[[-9, 9, 44], [6, 11, 44], [0, -20, 44]]} />
        <Tag point={[52, -40, 44]} by={[14, -18]} text="DKIM" />
        <Tag point={[52, -20, 22]} by={[20, -4]} text="SPF" />
        <Tag point={[-40, 40, 0]} by={[-16, 20]} text="TXT verify" />
      </g>
    </Scene>
  );
}

/** An event leaves MailVoidr and your app answers. */
export function WebhookDrawing() {
  return (
    <Scene>
      <g transform="translate(0 12)">
        <Line accent flow points={[[-44, 44, 36], [-44, 44, 70], [44, -44, 70], [44, -44, 48]]} />
        <Block x={-44} y={44} w={50} d={50} h={34} />
        <Block x={44} y={-44} w={50} d={50} h={46} />
        {[12, 22, 32].map((z) => (
          <Line key={z} faint points={[[26, -19, z], [62, -19, z]]} />
        ))}
        <Dot point={[0, 0, 70]} />
        <Tag point={[0, 0, 70]} by={[20, -12]} text="email.delivered" />
        <Tag point={[62, -19, 12]} by={[-12, 24]} text="200 OK" />
      </g>
    </Scene>
  );
}

function Member({ x, y, h, accent }: { x: number; y: number; h: number; accent?: boolean }) {
  return (
    <>
      <Line accent={accent} points={[[x, y, 0], [x, y, h]]} />
      <Shape accent={accent} points={rect(20, 20, h, x, y)} />
    </>
  );
}

/** One workspace, and people standing at different levels of access. */
export function TeamDrawing() {
  return (
    <Scene>
      <g transform="translate(0 12)">
        <Shape points={rect(120, 96)} />
        <Shape faint points={rect(100, 76)} />
        <Member x={-26} y={-16} h={50} accent />
        <Member x={30} y={-18} h={34} />
        <Member x={-26} y={24} h={34} />
        <Member x={28} y={22} h={18} />
        <Tag point={[-16, -26, 50]} by={[18, -12]} text="owner" />
        <Tag point={[40, -28, 34]} by={[14, -10]} text="admin" />
        <Tag point={[18, 32, 18]} by={[-30, 28]} text="member" />
      </g>
    </Scene>
  );
}

const bubble = (y: number): Point[] => [[-88, y, -4], [-16, y, -4], [-16, y, 46], [-88, y, 46]];

/** A question in a chat, answered from the API. */
export function AgentDrawing() {
  return (
    <Scene>
      <g transform="translate(8 6)">
        <Shape faint points={bubble(6)} />
        <Shape points={bubble(22)} />
        <Line points={[[-77, 22, 33], [-40, 22, 33]]} />
        <Line faint points={[[-77, 22, 22], [-28, 22, 22]]} />
        <Line faint points={[[-77, 22, 11], [-50, 22, 11]]} />
        <Block x={48} y={-2} w={50} d={50} h={34} />
        <Line accent flow points={[[-16, 23, 18], [48, 23, 18]]} />
        <Dot point={[48, 23, 18]} />
        <Tag point={[-77, 22, 33]} by={[-14, 34]} text="did it arrive?" />
        <Tag point={[73, -27, 34]} by={[8, -20]} text="delivered" />
      </g>
    </Scene>
  );
}
