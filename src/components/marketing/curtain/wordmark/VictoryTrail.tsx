/** The dotted line behind the victory plane. `flyVictory` draws both paths; the first one uncovers the second. */
export function VictoryTrail() {
  return (
    <svg data-trail width="1" height="1" className="invisible absolute overflow-visible" fill="none">
      <mask id="victory-trail" maskUnits="userSpaceOnUse" x="-4000" y="-3000" width="8000" height="6000">
        <path stroke="#fff" strokeWidth="14" />
      </mask>
      <path stroke="#3fcf89" strokeOpacity="0.6" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.01 11" mask="url(#victory-trail)" />
    </svg>
  );
}
