import { useEffect, useState } from 'react';
import { FactoryScene } from './components/FactoryScene';
import { ShipLoadingScene } from './components/ShipLoadingScene';
import './index.css';

function App() {
  const [progressLabel, setProgressLabel] = useState('00%');

  // Simple global progress listener for the nav (reads the motion value indirectly via scroll)
  useEffect(() => {
    const handler = () => {
      // We could expose progress from the scene, but for now we just show a nice label
      // The real progress lives inside FactoryScene via framer-motion
      const scroll = window.scrollY;
      const scene = document.querySelector('.scene-wrapper') as HTMLElement | null;
      if (scene) {
        const rect = scene.getBoundingClientRect();
        const start = scene.offsetTop - window.innerHeight * 0.1;
        const end = scene.offsetTop + scene.offsetHeight - window.innerHeight * 0.5;
        const p = Math.max(0, Math.min(1, (scroll - start) / (end - start)));
        setProgressLabel(`${Math.round(p * 100)}%`);
      } else {
        setProgressLabel('00%');
      }
    };

    window.addEventListener('scroll', handler, { passive: true });
    handler();
    return () => window.removeEventListener('scroll', handler);
  }, []);

  return (
    <>
      {/* Fixed top nav */}
      <nav className="nav">
        <div className="brand">
          STEEL HOUSE <span>JOURNEY</span> <span style={{ opacity: 0.35, marginLeft: 8 }}>/ 01 — FACTORY</span>
        </div>
        <div className="progress">SCROLL • {progressLabel}</div>
      </nav>

      {/* Short intro */}
      <header className="intro">
        <div className="intro-content">
          <h1>Two pieces.<br />One seam.</h1>
          <p>
            Scroll to bring the steel panels together. A laser then seals them in the center.
          </p>
        </div>
      </header>

      {/* The main scroll-driven SVG factory scene */}
      <FactoryScene />

      {/* Scene 2 start: sky fade + ocean waves sliding in from bottom + minimal rocking */}
      <ShipLoadingScene />

      <div className="footer-note">
        Scene 1 (factory) + Scene 2 start (port loading waves).<br />
        Immediate light blue sky. Three ocean layers continuously rock up/down at different speeds+amps (deepest biggest/slowest).<br />
        Direct RAF + setAttribute on the SVG &lt;path&gt;s for reliable live transform (no more static paths).<br />
        More (ship, crane, modules on pallet) next.
        <br /><br />
        Hard-refresh (Cmd/Ctrl+Shift+R) after edits. Tall scroll space for deliberate control.
      </div>
    </>
  );
}

export default App;
