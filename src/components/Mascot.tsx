// Bao, the app's panda mascot (original drawing, plain SVG shapes).
export function Mascot({ mood = 'happy', size = 96 }: { mood?: 'happy' | 'sad' | 'wow'; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Bao, el panda">
      <circle cx="30" cy="30" r="16" fill="#26221d" />
      <circle cx="90" cy="30" r="16" fill="#26221d" />
      <ellipse cx="60" cy="64" rx="44" ry="40" fill="#fff" stroke="#26221d" stroke-width="3" />
      <ellipse cx="42" cy="58" rx="11" ry="14" fill="#26221d" transform="rotate(-20 42 58)" />
      <ellipse cx="78" cy="58" rx="11" ry="14" fill="#26221d" transform="rotate(20 78 58)" />
      {mood === 'sad' ? (
        <>
          <path d="M37 60 q5 -4 10 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
          <path d="M73 60 q5 -4 10 0" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round" />
        </>
      ) : (
        <>
          <circle cx="44" cy="58" r="4.5" fill="#fff" />
          <circle cx="76" cy="58" r="4.5" fill="#fff" />
          <circle cx="45" cy="57" r="2" fill="#26221d" />
          <circle cx="77" cy="57" r="2" fill="#26221d" />
        </>
      )}
      <ellipse cx="60" cy="74" rx="6" ry="4" fill="#26221d" />
      {mood === 'sad' ? (
        <path d="M52 88 q8 -6 16 0" stroke="#26221d" stroke-width="3" fill="none" stroke-linecap="round" />
      ) : mood === 'wow' ? (
        <ellipse cx="60" cy="87" rx="5" ry="6" fill="#b3261e" />
      ) : (
        <path d="M50 82 q10 10 20 0" stroke="#26221d" stroke-width="3" fill="none" stroke-linecap="round" />
      )}
      <circle cx="34" cy="76" r="5" fill="#f4b6b0" opacity="0.7" />
      <circle cx="86" cy="76" r="5" fill="#f4b6b0" opacity="0.7" />
      <path d="M30 100 q30 14 60 0 l-4 10 q-26 10 -52 0 z" fill="#b3261e" />
    </svg>
  );
}
