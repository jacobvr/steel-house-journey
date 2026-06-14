import { useRef, useEffect, useState } from 'react';
import { useScroll, useTransform } from 'framer-motion';

export function ShipLoadingScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 5%', 'end 85%'],
  });

  const progress = useTransform(scrollYProgress, (v) =>
    Math.max(0, Math.min(1, v)),
  );

  // Waves slide in from bottom after some scroll space.
  const wavesSlide = useTransform(progress, [0.1, 0.4], [80, 0]);

  // Ship loading: crane on shore lowers one container (matching the others on the ship).
  // Simple vertical only, like the factory laser. Starts at top of crane.
  const loadProgress = useTransform(progress, [0.12, 0.88], [0, 1]);

  // Fixed trolley position on the crane boom (right-most shore crane, no horizontal movement during lowering).
  const trolleyX = 446;

  // Container lowers purely vertically from the crane boom top down to deck.
  // Starts just below the boom (top of crane), not from top of page.
  const containerTopY = useTransform(loadProgress, [0.18, 0.82], [270, 516]);

  // Refs to the actual DOM SVG elements. We mutate them directly from the RAF below.
  const wavesGRef = useRef<SVGGElement>(null);
  const deepPathRef = useRef<SVGPathElement>(null);
  const midPathRef = useRef<SVGPathElement>(null);
  const surfacePathRef = useRef<SVGPathElement>(null);
  const containerGRef = useRef<SVGGElement>(null);
  const cableRef = useRef<SVGLineElement>(null);

  // For reframing in landscape (iPhone etc.)
  const svgRef = useRef<SVGSVGElement>(null);
  const actionGRef = useRef<SVGGElement>(null);
  const [isLandscape, setIsLandscape] = useState(false);

  // Pure native requestAnimationFrame loop.
  // Real elapsed time via performance.now() for reliable continuous motion (independent of any scroll or framer values).
  // Direct setAttribute on the exact <g> and <path> DOM nodes — same as your successful manual devtools edits.
  // No units in the SVG transform attribute. Smooth (float) values for natural motion.
  // Reverted to the original gentle "first numbers" amplitudes (12/7/4) with natural ocean-like frequencies and phasing.
  useEffect(() => {
    let raf = 0;
    const start = performance.now();

    const tick = () => {
      const elapsedSec = (performance.now() - start) / 1000;

      // Natural gentle rocking — slow deep swells + faster surface ripples.
      // First numbers: amps 12 / 7 / 4 for subtle but clear layered parallax.
      // Frequencies chosen for pleasant, realistic ocean motion (no crazy swings or jitter).
      const r1 = Math.sin(elapsedSec * 0.55) * 12;        // deepest, slowest, biggest (long swell)
      const r2 = Math.sin(elapsedSec * 0.95 + 1.5) * 7;   // medium layer
      const r3 = Math.sin(elapsedSec * 1.65 + 3) * 4;     // surface, fastest, smallest ripples

      // Scroll-driven slide-in for the whole group (near 0 once in scene).
      const slideY = wavesSlide.get();

      if (wavesGRef.current) {
        wavesGRef.current.setAttribute('transform', `translate(0, ${slideY})`);
      }
      if (deepPathRef.current) {
        deepPathRef.current.setAttribute('transform', `translate(0, ${r1})`);
      }
      if (midPathRef.current) {
        midPathRef.current.setAttribute('transform', `translate(0, ${r2})`);
      }
      if (surfacePathRef.current) {
        surfacePathRef.current.setAttribute('transform', `translate(0, ${r3})`);
      }

      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [wavesSlide]);

  // Scroll-driven updates for crane container and single cable.
  // Direct setAttribute on plain SVG elements (like the waves) to avoid any Framer Motion
  // positioning quirks that can cause elements to appear absolutely positioned at page top-left.
  useEffect(() => {
    const update = () => {
      const y = containerTopY.get();
      if (containerGRef.current) {
        containerGRef.current.setAttribute('transform', `translate(420, ${y})`);
      }
      if (cableRef.current) {
        cableRef.current.setAttribute('y2', String(y));
      }
    };
    const unsub = containerTopY.on('change', update);
    update(); // set initial position
    return unsub;
  }, [containerTopY]);

  // Landscape detection + reframing for horizontal views (e.g. iPhone landscape feels "zoomed in")
  useEffect(() => {
    const mql = window.matchMedia('(orientation: landscape)');
    const update = () => setIsLandscape(mql.matches);
    update();
    mql.addEventListener('change', update);
    window.addEventListener('resize', update); // safety for visualViewport changes
    return () => {
      mql.removeEventListener('change', update);
      window.removeEventListener('resize', update);
    };
  }, []);

  // Dynamically set preserveAspectRatio and vertically shift the main action (ship+crane+container)
  // so the important content is better framed when the device aspect is very wide.
  useEffect(() => {
    if (svgRef.current) {
      svgRef.current.setAttribute('preserveAspectRatio', 'xMidYMid meet');
    }
    if (actionGRef.current) {
      // In landscape, shift the action content upward in viewBox units so the ship/crane
      // isn't stuck at the bottom of the fully-visible 800-unit design.
      const shift = isLandscape ? -70 : 0;
      actionGRef.current.setAttribute('transform', `translate(0, ${shift})`);
    }
  }, [isLandscape]);

  // Simple wave path helper — static per layer (different base/amp/freq for visual variety)
  // We drive "up and down" purely via direct `transform="translate(0, DELTA)"` set on the elements every frame (no horizontal).
  const makeWavePath = (baseY: number, amp: number, freq: number) => {
    let d = `M 0 ${baseY}`;
    for (let x = 20; x <= 1200; x += 25) {
      const y = baseY + Math.sin((x / freq) * Math.PI * 2) * amp;
      d += ` L ${x} ${y}`;
    }
    d += ' L 1200 800 L 0 800 Z';
    return d;
  };

  // Static wave shapes per layer (different base/amp/freq for variety in the wave "texture").
  // Rocking + slide-in handled by RAF + setAttribute on the real DOM nodes (guarantees live transform attr + visible movement).
  const waveDeep = makeWavePath(760, 18, 280);
  const waveMid = makeWavePath(680, 14, 220);
  const waveSurface = makeWavePath(600, 11, 170);

  return (
    <div ref={containerRef} className='scene-wrapper'>
      <div
        ref={viewportRef}
        className='scene-viewport'
        style={{ background: '#0a0f1c' }}
      >
        <svg
          ref={svgRef}
          className='scene-svg'
          viewBox='0 0 1200 800'
          preserveAspectRatio='xMidYMid meet'
        >
          {/* Sky - light blue (starts right away, no black fade) */}
          <rect x='0' y='0' width='1200' height='800' fill='#a8d5ff' />

          {/* Ocean waves: outer <g> handles slide-in (scroll progress).
              Each <path> gets independent vertical rocking via direct setAttribute('transform', `translate(0, N)`).
              Exactly the same mutation that worked in your devtools.
              Smooth natural motion (no rounding, no px units). Reverted to the original gentle first amplitudes (12/7/4)
              with realistic ocean frequencies and phase offsets for calm layered parallax. */}
          <g ref={wavesGRef}>
            <path
              ref={deepPathRef}
              d={waveDeep}
              fill='#0a2530'
              opacity='0.97'
            />
            <path ref={midPathRef} d={waveMid} fill='#1a3f5a' opacity='0.88' />
            <path
              ref={surfacePathRef}
              d={waveSurface}
              fill='#2f7aa8'
              opacity='0.78'
            />
          </g>

          {/* Shore / dock on the right-most side (crane stands on this concrete pier, separate from the water/ship) */}
          <rect x="880" y="545" width="320" height="100" fill="#555555" />
          <rect x="880" y="545" width="320" height="6" fill="#444444" />

          {/* Main action group (ship + crane + lowering container) — we apply a vertical
              shift in landscape so the key content isn't pinned to the bottom of the
              fully-visible design when using 'meet'. */}
          <g ref={actionGRef}> 

          {/* Huge freight ship - half size, realistic shape, red hull, 20+ containers on deck */}
          <g>
            {/* Red hull - proper ship shape with pointed bow (left), flat stern, sits in water */}
            <path
              d="M 180 562 L 200 635 L 725 635 L 745 562 L 745 555 L 180 555 Z"
              fill="#b83a2c"
            />
            {/* Deck (gray on top of hull) */}
            <rect x="195" y="548" width="530" height="22" fill="#34495e" />
            {/* Deck rails / lines */}
            <rect x="200" y="550" width="80" height="5" fill="#2c3e50" />
            <rect x="290" y="550" width="80" height="5" fill="#2c3e50" />
            <rect x="380" y="550" width="80" height="5" fill="#2c3e50" />
            <rect x="470" y="550" width="80" height="5" fill="#2c3e50" />
            <rect x="560" y="550" width="80" height="5" fill="#2c3e50" />
            <rect x="650" y="550" width="70" height="5" fill="#2c3e50" />

            {/* Bridge / superstructure (near stern, right side of ship) */}
            <rect x="585" y="410" width="88" height="138" fill="#2c3e50" />
            {/* Bridge windows (lit) */}
            <rect x="592" y="425" width="16" height="11" fill="#5dade2" />
            <rect x="612" y="425" width="16" height="11" fill="#5dade2" />
            <rect x="632" y="425" width="16" height="11" fill="#5dade2" />
            <rect x="652" y="425" width="16" height="11" fill="#5dade2" />
            <rect x="592" y="442" width="16" height="11" fill="#5dade2" />
            <rect x="612" y="442" width="16" height="11" fill="#5dade2" />
            <rect x="632" y="442" width="16" height="11" fill="#5dade2" />
            <rect x="652" y="442" width="16" height="11" fill="#5dade2" />
            <rect x="592" y="459" width="16" height="11" fill="#5dade2" />
            <rect x="612" y="459" width="16" height="11" fill="#5dade2" />
            <rect x="632" y="459" width="16" height="11" fill="#5dade2" />
            <rect x="652" y="459" width="16" height="11" fill="#5dade2" />

            {/* Funnel (smokestack) red */}
            <rect x="645" y="325" width="26" height="82" fill="#b83a2c" />
            <rect x="643" y="320" width="30" height="8" fill="#2c3e50" />

            {/* Static containers on deck - 20+ total (7 columns, mixed 3-4 high) */}
            {/* Left group (before landing spot) */}
            {/* Col1 x195 w52 h32, 3 high */}
            <rect x="195" y="516" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="195" y="484" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="195" y="452" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            {/* Col2 x250, 4 high */}
            <rect x="250" y="516" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="250" y="484" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="250" y="452" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="250" y="420" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            {/* Col3 x305, 3 high */}
            <rect x="305" y="516" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="305" y="484" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="305" y="452" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            {/* Col4 x360, 4 high */}
            <rect x="360" y="516" width="52" height="32" fill="#5d8a4a" stroke="#25313f" strokeWidth="1.5" />
            <rect x="360" y="484" width="52" height="32" fill="#5d8a4a" stroke="#25313f" strokeWidth="1.5" />
            <rect x="360" y="452" width="52" height="32" fill="#5d8a4a" stroke="#25313f" strokeWidth="1.5" />
            <rect x="360" y="420" width="52" height="32" fill="#5d8a4a" stroke="#25313f" strokeWidth="1.5" />

            {/* Right group (after landing spot around x=390) */}
            {/* Col5 x545, 3 high */}
            <rect x="545" y="516" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="545" y="484" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="545" y="452" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            {/* Col6 x600, 4 high */}
            <rect x="600" y="516" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="600" y="484" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="600" y="452" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            <rect x="600" y="420" width="52" height="32" fill="#3d7a9c" stroke="#25313f" strokeWidth="1.5" />
            {/* Col7 x655, 3 high */}
            <rect x="655" y="516" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="655" y="484" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
            <rect x="655" y="452" width="52" height="32" fill="#4a5c6e" stroke="#25313f" strokeWidth="1.5" />
          </g>

          {/* Large port gantry crane on the shore, right-most side */}
          <g>
            {/* Crane tower legs (tall and industrial, on the dock/shore far right) */}
            <rect x="980" y="165" width="18" height="455" fill="#2a2a2a" />
            <rect x="1033" y="165" width="18" height="455" fill="#2a2a2a" />
            {/* Top cross beam */}
            <rect x="973" y="160" width="85" height="16" fill="#252525" />
            {/* Long horizontal boom reaching left over the ship from the shore crane */}
            <rect x="260" y="252" width="740" height="13" fill="#252525" />
            {/* Boom support structure */}
            <line x1="980" y1="175" x2="620" y2="252" stroke="#3a3a3a" strokeWidth="7" strokeLinecap="round" />

            {/* Fixed trolley (no horizontal animation during lowering) */}
            <g transform={`translate(${trolleyX}, 252)`}>
              <rect x="-20" y="-10" width="40" height="22" fill="#484848" rx="2" />
              <rect x="-24" y="5" width="48" height="5" fill="#333" />
            </g>
          </g>

          {/* The container being lowered (same as the rest on the ship: simple matching style, plain rect) */}
          <g ref={containerGRef}>
            {/* Spreader bar at top (where the single cable attaches) */}
            <rect x="-2" y="-2" width="56" height="4" fill="#222222" />
            {/* Container body - exactly same style/size as the other containers on the ship, but yellow */}
            <rect
              x="0"
              y="0"
              width="52"
              height="32"
              fill="#f1c40f"
              stroke="#25313f"
              strokeWidth="1.5"
            />
          </g>

          {/* Single cable - simple vertical from fixed point at top of crane (boom) down to container */}
          <line
            ref={cableRef}
            x1={trolleyX}
            y1="252"
            x2={trolleyX}
            y2="270"
            stroke="#3f3f3f"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          </g> {/* /actionGRef */}
        </svg>

        {/* Placeholder text for the scene (will refine with user) */}
        <div className='description' style={{ top: '55%', opacity: 0.9 }}>
          Modules are carefully
          <br />
          lowered onto the
          <br />
          massive container ship.
        </div>
      </div>
    </div>
  );
}
