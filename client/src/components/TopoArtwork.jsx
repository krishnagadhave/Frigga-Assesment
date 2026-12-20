export function TopoArtwork({ seed = 1 }) {
  const offset = (seed % 5) * 8;
  return (
    <svg
      className="topo-bg"
      viewBox="0 0 400 180"
      preserveAspectRatio="xMidYMid slice"
      aria-hidden="true"
    >
      <path
        d={`M-20 ${130 - offset} Q 90 ${70 + offset}, 190 ${110 - offset} T 420 ${85 + offset} L 420 200 L -20 200 Z`}
        fill="rgba(255,255,255,0.16)"
      />
      <path
        d={`M-20 ${152 - offset / 2} Q 120 ${95 - offset}, 240 ${132 + offset / 2} T 420 118 L 420 200 L -20 200 Z`}
        fill="rgba(0,0,0,0.22)"
      />
      <path
        d="M-10 42 C 90 12, 180 78, 285 38 C 340 18, 375 30, 415 20"
        fill="none"
        stroke="rgba(255,255,255,0.24)"
        strokeWidth="1.2"
      />
      <path
        d="M-10 66 C 85 34, 175 102, 290 62 C 345 44, 375 56, 415 46"
        fill="none"
        stroke="rgba(255,255,255,0.18)"
        strokeWidth="1.1"
      />
      <path
        d="M-10 92 C 95 62, 185 124, 295 86 C 350 68, 380 80, 415 72"
        fill="none"
        stroke="rgba(255,255,255,0.14)"
        strokeWidth="1"
      />
    </svg>
  );
}
