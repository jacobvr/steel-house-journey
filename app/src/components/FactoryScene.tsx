import { useRef, useEffect } from 'react';
import {
  useScroll,
  useTransform,
  useMotionValue,
  motion,
  animate,
} from 'framer-motion';
import { Sparks } from './Sparks';

export function FactoryScene() {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start 4%', 'end 88%'], // much wider range → way more physical scroll distance for fine control and seeing the full laser finish
  });

  const progress = useTransform(scrollYProgress, (v) =>
    Math.max(0, Math.min(1, v)),
  );

  // Two shining metal pieces slide in from the sides and meet (clasp) in the center
  const leftX = useTransform(progress, [0, 0.58], [-520, 0]);
  const rightX = useTransform(progress, [0, 0.58], [520, 0]);

  // Weld / laser phase begins once the pieces clasp.
  // Laser finishes at 0.92 so the last chunk of scroll is pure "enjoy the completed bright seam"
  const weldProgress = useTransform(progress, [0.56, 0.92], [0, 1]);

  // Red sparking laser runs from BOTTOM to TOP as scroll advances
  const laserTravel = useTransform(weldProgress, [0, 1], [655, 145]);

  // Derived positions so framer gets clean MotionValues (avoids NaN in SVG attrs)
  const headTop = useTransform(laserTravel, (v) => v - 38);
  const headBottom = useTransform(laserTravel, (v) => v + 38);
  const haloTop = useTransform(laserTravel, (v) => v - 55);
  const haloBottom = useTransform(laserTravel, (v) => v + 55);

  // Extra spread for flying sparks
  const sparkSpread = useTransform(weldProgress, [0, 1], [0, 26]);

  // Continuous spark animation value - drives constant sparking once laser is active
  const sparkAnim = useMotionValue(0);

  useEffect(() => {
    let controls;
    const startConstantSparks = () => {
      // Loop the spark animation continuously while in laser phase
      controls = animate(sparkAnim, 100, {
        duration: 0.9,
        ease: 'linear',
        repeat: Infinity,
      });
    };

    const unsubscribe = weldProgress.on('change', (v) => {
      if (v > 0.01 && !controls) {
        startConstantSparks();
      } else if (v <= 0.01 && controls) {
        controls.stop();
        controls = null;
        sparkAnim.set(0);
      }
    });

    return () => {
      unsubscribe();
      if (controls) controls.stop();
    };
  }, [weldProgress, sparkAnim]);

  // Getter for current laser head in viewport CSS pixels (used by the canvas particle system)
  const getLaserHead = () => {
    const vp = viewportRef.current;
    if (!vp) return null;

    const rect = vp.getBoundingClientRect();
    const cssW = rect.width;
    const cssH = rect.height;

    const scaleX = cssW / 1200;
    const scaleY = cssH / 800;

    const svgY = (laserTravel.get() as number) || 400;
    return {
      x: 600 * scaleX,
      y: svgY * scaleY,
    };
  };

  // Derived clean MotionValues for spark positions (framer needs direct MotionValues for SVG attrs)
  const s1Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 - 14 - s * 0.55 + Math.sin(t * 0.8) * 4,
  );
  const s1Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v - 12 + Math.sin(t * 1.2) * 6,
  );
  const s2Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 - 22 - s * 0.9 + Math.sin(t * 0.6 + 1) * 5,
  );
  const s2Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v + 19 + Math.sin(t * 0.9 + 2) * 7,
  );
  const s3Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 - 8 - s * 0.3 + Math.sin(t * 1.1) * 3,
  );
  const s3Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v + 38 + Math.sin(t * 0.7 + 0.5) * 5,
  );
  const s4Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 + 13 + s * 0.6 + Math.sin(t * 0.75) * 4,
  );
  const s4Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v - 18 + Math.sin(t * 1.3 + 1.5) * 6,
  );
  const s5Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 + 19 + s * 0.85 + Math.sin(t * 0.5 + 3) * 5,
  );
  const s5Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v + 14 + Math.sin(t * 1.0 + 2.5) * 8,
  );
  const s6Cx = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 + 7 + s * 0.25 + Math.sin(t * 0.95) * 3,
  );
  const s6Cy = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v + 42 + Math.sin(t * 0.65 + 1) * 4,
  );

  // Streak ends (to avoid expression NaN on motion attrs)
  const streak1X2 = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 - 29 - s * 1.1 + Math.sin(t * 1.4) * 3,
  );
  const streak1Y2 = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v - 25 + Math.sin(t * 0.8) * 4,
  );
  const streak2X2 = useTransform(
    [sparkSpread, sparkAnim],
    ([s, t]) => 600 + 27 + s * 1.05 + Math.sin(t * 1.2 + 2) * 4,
  );
  const streak2Y2 = useTransform(
    [laserTravel, sparkAnim],
    ([v, t]) => v - 31 + Math.sin(t * 0.7) * 5,
  );

  // The centered description text (fades; plates will cover it fully)
  const textOpacity = useTransform(progress, [0.58, 0.88], [1, 0.1]);

  return (
    <div ref={containerRef} className='scene-wrapper'>
      <div
        ref={viewportRef}
        className='scene-viewport'
        style={{ background: '#0a0f1c' }}
      >
        <svg
          className='scene-svg'
          viewBox='0 0 1200 800'
          preserveAspectRatio='xMidYMid slice'
        >
          {/* Dark background */}
          <rect x='0' y='0' width='1200' height='800' fill='#0a0f1c' />

          {/* Very faint distant factory structure (subtle parallax layer) */}
          <motion.g
            style={{ x: useTransform(progress, [0, 1], [-6, 6]) }}
            opacity={0.1}
          >
            <rect
              x='90'
              y='90'
              width='1020'
              height='620'
              fill='none'
              stroke='#334155'
              strokeWidth='16'
            />
            <line
              x1='210'
              y1='130'
              x2='210'
              y2='670'
              stroke='#334155'
              strokeWidth='5'
            />
            <line
              x1='990'
              y1='130'
              x2='990'
              y2='670'
              stroke='#334155'
              strokeWidth='5'
            />
          </motion.g>

          <defs>
            <linearGradient id='metal' x1='0%' y1='0%' x2='100%' y2='0%'>
              <stop offset='0%' stopColor='#1f2937' />
              <stop offset='16%' stopColor='#475569' />
              <stop offset='36%' stopColor='#e0e7ff' />
              <stop offset='50%' stopColor='#f8fafc' />
              <stop offset='64%' stopColor='#e0e7ff' />
              <stop offset='84%' stopColor='#475569' />
              <stop offset='100%' stopColor='#1f2937' />
            </linearGradient>

            {/* Glow filter for the laser core / explosion — gives soft bloom like the reference */}
            <filter id='redGlow' x='-200%' y='-200%' width='500%' height='500%'>
              <feGaussianBlur
                in='SourceGraphic'
                stdDeviation='2.5'
                result='coloredBlur'
              />
              <feMerge>
                <feMergeNode in='coloredBlur' />
                <feMergeNode in='SourceGraphic' />
              </feMerge>
            </filter>
            {/* Stronger outer glow layer */}
            <filter
              id='redGlowStrong'
              x='-300%'
              y='-300%'
              width='700%'
              height='700%'
            >
              <feGaussianBlur
                in='SourceGraphic'
                stdDeviation='6'
                result='coloredBlur'
              />
              <feMerge>
                <feMergeNode in='coloredBlur' />
                <feMergeNode in='SourceGraphic' />
              </feMerge>
            </filter>
          </defs>

          {/* Centered description inside SVG (foreignObject for wrapping on mobile).
              Placed before the plates in drawing order so the plates physically close over / cover the text when they clasp at the center — restoring the cool "sealed" effect. */}
          <g>
            <foreignObject x='150' y='305' width='900' height='160'>
              <div
                xmlns='http://www.w3.org/1999/xhtml'
                style={{
                  fontFamily:
                    'system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif',
                  fontSize: '18px',
                  color: '#e2e8f0',
                  textAlign: 'center',
                  lineHeight: '1.35',
                  maxWidth: '520px',
                  margin: '0 auto',
                  whiteSpace: 'normal',
                  wordWrap: 'break-word',
                  padding: '0 10px',
                  fontWeight: '800',
                }}
              >
                Two precision steel
                <br />
                panels brought
                <br />
                together by laser.
              </div>
            </foreignObject>
          </g>

          {/* LEFT SHINING METAL PIECE - stops exactly at the middle seam (x=600) */}
          <motion.g style={{ x: leftX }}>
            <rect
              x='180'
              y='145'
              width='420'
              height='510'
              rx='6'
              fill='url(#metal)'
              stroke='#1e2937'
              strokeWidth='4'
            />
            {/* House module structural framing */}
            <g stroke='#1e2937' strokeWidth='3' opacity='0.6'>
              <line x1='225' y1='160' x2='225' y2='640' />
              <line x1='290' y1='160' x2='290' y2='640' />
              <line x1='355' y1='160' x2='355' y2='640' />
              <line x1='420' y1='160' x2='420' y2='640' />
              <line x1='485' y1='160' x2='485' y2='640' />
              <line x1='550' y1='160' x2='550' y2='640' />
              <line x1='195' y1='230' x2='585' y2='230' />
              <line x1='195' y1='330' x2='585' y2='330' />
              <line x1='195' y1='430' x2='585' y2='430' />
              <line x1='195' y1='530' x2='585' y2='530' />
            </g>
            {/* Specular shine highlight */}
            <rect
              x='180'
              y='145'
              width='420'
              height='510'
              rx='6'
              fill='none'
              stroke='#a5b4fc'
              strokeWidth='2'
              opacity='0.45'
            />
            <rect
              x='195'
              y='155'
              width='16'
              height='490'
              fill='#e0e7ff'
              opacity='0.32'
            />
          </motion.g>

          {/* RIGHT SHINING METAL PIECE - stops exactly at the middle seam (x=600) */}
          <motion.g style={{ x: rightX }}>
            <rect
              x='600'
              y='145'
              width='420'
              height='510'
              rx='6'
              fill='url(#metal)'
              stroke='#1e2937'
              strokeWidth='4'
            />
            <g stroke='#1e2937' strokeWidth='3' opacity='0.6'>
              <line x1='645' y1='160' x2='645' y2='640' />
              <line x1='710' y1='160' x2='710' y2='640' />
              <line x1='775' y1='160' x2='775' y2='640' />
              <line x1='840' y1='160' x2='840' y2='640' />
              <line x1='905' y1='160' x2='905' y2='640' />
              <line x1='970' y1='160' x2='970' y2='640' />
              <line x1='615' y1='230' x2='1005' y2='230' />
              <line x1='615' y1='330' x2='1005' y2='330' />
              <line x1='615' y1='430' x2='1005' y2='430' />
              <line x1='615' y1='530' x2='1005' y2='530' />
            </g>
            <rect
              x='600'
              y='145'
              width='420'
              height='510'
              rx='6'
              fill='none'
              stroke='#a5b4fc'
              strokeWidth='2'
              opacity='0.45'
            />
            <rect
              x='989'
              y='155'
              width='16'
              height='490'
              fill='#e0e7ff'
              opacity='0.32'
            />
          </motion.g>

          {/* RED SPARKING LASER — sharp pop when plates clasp, bottom-to-top travel.
               Stylized explosion core at the head + constant sparks bursting outward from the center of the weld (matching the reference look).
               Thick seam + core cover the text. */}
          <motion.g
            style={{
              opacity: useTransform(weldProgress, (v) => (v < 0.04 ? 0 : 1)),
            }}
          >
            {/* Main vertical weld seam (the path being fused) */}
            <motion.line
              x1='600'
              y1='145'
              x2='600'
              y2='655'
              stroke='#7f1d1d'
              strokeWidth='18'
              strokeLinecap='round'
            />

            {/* The bright "explosion" core at the current laser head position — rounded capsule like the reference */}
            {/* Outer soft glow capsule */}
            <motion.rect
              x='596'
              y={useTransform(laserTravel, (v) => v - 32)}
              width='8'
              height='64'
              rx='4'
              fill='#ef4444'
              style={{ opacity: 0.6 }}
              filter='url(#redGlowStrong)'
            />
            {/* Main bright capsule */}
            <motion.rect
              x='597.5'
              y={useTransform(laserTravel, (v) => v - 26)}
              width='5'
              height='52'
              rx='2.5'
              fill='#fee2e2'
              filter='url(#redGlow)'
            />
            {/* Inner super bright core line */}
            <motion.line
              x1='600'
              y1={useTransform(laserTravel, (v) => v - 20)}
              x2='600'
              y2={useTransform(laserTravel, (v) => v + 20)}
              stroke='#ffffff'
              strokeWidth='1.5'
              strokeLinecap='round'
            />

            {/* CONSTANT SPARKING / EXPLOSION from the center of the core.
                Short directional streaks + dots radiate outward.
                Driven by continuous sparkAnim loop so they keep exploding/sparking lively as long as the laser is active. */}
            <g>
              {/* Left side burst (angled streaks + dots) */}
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 - 18 - s * 0.65 + Math.sin(t * 2.2) * 3,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v - 4 + Math.sin(sparkAnim.get() * 1.8) * 2,
                )}
                stroke='#f87171'
                strokeWidth='1.8'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.85) }}
              />
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 - 26 - s * 0.55 + Math.sin(t * 1.6 + 1) * 4,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v + 7 + Math.sin(sparkAnim.get() * 2.4) * 3,
                )}
                stroke='#ef4444'
                strokeWidth='1.4'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.7) }}
              />
              <motion.circle
                cx={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 - 32 - s * 0.8 + Math.sin(t * 3.1) * 2,
                )}
                cy={useTransform(laserTravel, (v) => v + 2)}
                r='1.6'
                fill='#fee2e2'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.6) }}
              />

              {/* Right side burst */}
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 + 17 + s * 0.7 + Math.sin(t * 1.9 + 0.5) * 3,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v - 6 + Math.sin(sparkAnim.get() * 2.1) * 2.5,
                )}
                stroke='#f87171'
                strokeWidth='1.7'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.82) }}
              />
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 + 25 + s * 0.6 + Math.sin(t * 2.7 + 2) * 4,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v + 5 + Math.sin(sparkAnim.get() * 1.5) * 3,
                )}
                stroke='#ef4444'
                strokeWidth='1.3'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.68) }}
              />
              <motion.circle
                cx={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 + 30 + s * 0.85 + Math.sin(t * 2.8) * 2.5,
                )}
                cy={useTransform(laserTravel, (v) => v - 1)}
                r='1.5'
                fill='#fca5a5'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.55) }}
              />

              {/* More angled sparks for density (upper and lower from the core) */}
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 - 14 - s * 0.4 + Math.sin(t * 3.4 + 3) * 2,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v - 14 + Math.sin(sparkAnim.get() * 2.6) * 2,
                )}
                stroke='#ef4444'
                strokeWidth='1.2'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.6) }}
              />
              <motion.line
                x1='600'
                y1={laserTravel}
                x2={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 + 13 + s * 0.45 + Math.sin(t * 2.0 + 1.5) * 3,
                )}
                y2={useTransform(
                  laserTravel,
                  (v) => v + 13 + Math.sin(sparkAnim.get() * 3.0) * 2.5,
                )}
                stroke='#f87171'
                strokeWidth='1.1'
                strokeLinecap='round'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.58) }}
              />

              {/* Tiny embers / extra dots flying further out */}
              <motion.circle
                cx={useTransform(
                  [sparkSpread, sparkAnim],
                  ([s, t]) => 600 - 38 - s * 1.1 + Math.sin(t * 4.2) * 3,
                )}
                cy={useTransform(
                  laserTravel,
                  (v) => v + 18 + Math.sin(sparkAnim.get() * 1.2) * 4,
                )}
                r='1.2'
                fill='#fee2e2'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.45) }}
              />
              <motion.circle
                cx={useTransform(
                  [sparkSpread, sparkAnim] as const,
                  ([s, t]) => 600 + 35 + (s as number) * 0.95 + Math.sin((t as number) * 3.7 + 2.5) * 4,
                )}
                cy={useTransform(
                  laserTravel,
                  (v) => v - 16 + Math.sin(sparkAnim.get() * 2.3) * 3,
                )}
                r='1.3'
                fill='#f87171'
                style={{ opacity: useTransform(weldProgress, (v) => v * 0.5) }}
              />
            </g>
          </motion.g>

          {/* Final bright sealed seam — fully visible and clean at the end of the scroll so you can see the laser finish properly */}
          <motion.line
            x1='600'
            y1='145'
            x2='600'
            y2='655'
            stroke='#fee2e2'
            strokeWidth='3.5'
            strokeLinecap='round'
            style={{
              opacity: useTransform(weldProgress, (v) =>
                Math.min(1, Math.max(0, (v - 0.1) * 1.15)),
              ),
            }}
          />
        </svg>

        {/* Canvas "snow-style" particles:
            - Fly out from the current laser head position (center of the weld)
            - Collect / pile up at the very bottom of the viewport
            - Disappear after a few seconds
            Pure canvas particles for good performance and natural "snow/ember" behavior.
        */}
        <Sparks
          active={(weldProgress.get() as number) > 0.04}
          getLaserHead={getLaserHead}
        />
      </div>
    </div>
  );
}
