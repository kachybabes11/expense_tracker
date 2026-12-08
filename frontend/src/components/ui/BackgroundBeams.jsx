const beamPaths = [
  "M-120 610C140 420 258 705 492 590C704 486 765 244 1120 190",
  "M-80 755C176 592 310 756 522 646C760 522 846 342 1280 282",
  "M160 850C380 642 500 792 720 636C928 488 996 346 1320 312",
  "M-60 440C190 306 322 502 554 410C756 330 876 172 1200 132",
];

const BackgroundBeams = () => (
  <svg
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 h-full w-full"
    fill="none"
    preserveAspectRatio="xMidYMid slice"
    viewBox="0 0 1200 800"
  >
    <defs>
      <linearGradient id="dashboard-beam-gradient" x1="0" x2="1" y1="0" y2="1">
        <stop offset="0%" stopColor="#34d399" stopOpacity="0" />
        <stop offset="50%" stopColor="#34d399" stopOpacity="0.5" />
        <stop offset="100%" stopColor="#2dd4bf" stopOpacity="0" />
      </linearGradient>
    </defs>
    {beamPaths.map((path, index) => (
      <path
        key={path}
        d={path}
        pathLength="1"
        stroke="url(#dashboard-beam-gradient)"
        strokeWidth="1"
        className="dashboard-beam"
        style={{
          animationDuration: `${5 + index}s`,
          animationDelay: `${index * 0.7}s`,
        }}
      />
    ))}
  </svg>
);

export default BackgroundBeams;
