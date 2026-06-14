# Steel House Journey — Parallax Storytelling Plan

**Core Vision**
A beautiful, Apple.com-style single-page scrolling experience that shows the complete journey of steel house parts:
Factory in China → loaded on ship → shipped across ocean → unloaded in USA → trucked across country → unloaded at site → 2-story modern house built.

The experience uses heavy parallax, scroll-driven animation, and "things coming together" mechanics. One continuous scroll, with each stage feeling cinematic and deliberate (generous scroll space so the user can control the timing).

**Tech Direction (Current, Proven in Factory Scene)**

- React + Vite + TypeScript + Framer Motion (useScroll + useTransform for progress-driven everything)
- SVG for the main mechanical/structural elements (plates, ship, cranes, house frame, etc.) — clean vector illustration style
- Canvas overlay for organic particle effects (sparks/embers that explode from the action, fly, fall with gravity, collect at the bottom of the viewport like snow or glowing debris, then fade and disappear after a few seconds)
- Dark, industrial-cinematic aesthetic (deep navy/grays + warm red/orange accents for energy/laser/weld moments)
- Text is minimal (1–3 short lines), centered, and gets "sealed" or covered by the mechanical action or the energy effect
- Each stage is a very tall scroll section with a sticky full-viewport visual area so the animation plays out with lots of control and "linger" room at the end
- Mobile considerations: text wraps, particle floor respects actual visual viewport height, no fragile pixel assumptions

**The Stages (in order)**

1. **Factory — China (Current reference scene — the direction we like)**
   Two large shining steel house wall panels slide in from left and right.
   They stop exactly in the middle, abutting cleanly (no body overlap between the plates).
   Centered text (3 shorter lines) sits in the middle.
   When the plates clasp, a bright red laser appears and travels the **full height of the plates** (edge to edge, no margins) from bottom to top.
   The laser has a glowing rounded capsule "head" that moves with it.
   Constant red sparking particles explode from the exact center of the moving head, fly outward, fall with gravity, collect and pile up at the **true bottom of the viewport**, then fade and disappear after a few seconds (snow/ember accumulation effect).
   The plates physically close over/cover the text as they meet; the laser then runs over the sealed seam.
   Very tall scroll space so you can slowly drive the whole sequence.
   Pure SVG for plates + laser beam/capsule + canvas only for the particles.

2. **Loading onto Ship — Chinese Port (Implemented)**

A half-scale but still imposing red container ship with a realistic side-view silhouette: pointed bow, long flat deck, raised bridge with multiple lit windows, and a prominent red funnel.

The deck is loaded with 20+ containers arranged in seven columns of varying stack heights (3–4 high) using simple colored rects (steel blues, teals, greens) with dark strokes to convey a fully loaded vessel.

The ocean consists of three overlapping wave layers whose baseY values have been lowered and spread (surface 600, mid 680, deep 760 in viewBox units). This makes the wavy bands and layered color transitions extend far down the viewport with no visible hard bottom edges of the fills. The rocking is gentle and natural (amplitudes reverted to the original subtle "first numbers" 12/7/4 with frequencies tuned for calm ocean motion: 0.55 / 0.95 / 1.65). Continuous independent rocking is powered by a `requestAnimationFrame` loop using `performance.now()` elapsed time + `Math.sin` + direct `setAttribute('transform', ...)` on plain `<path>` elements (Framer Motion SVG transforms proved unreliable).

A classic tall black industrial gantry crane stands on the far right on a solid gray dock/pier rectangle (the "shore"). The crane has a long boom, a fixed trolley, and a **single vertical cable** only.

Scroll-driven animation (deliberate, generous progress range for user control):
- Pure vertical "laser-style" motion (no horizontal movement of the container during the drop).
- The little container starts at the top of the crane (just under the boom, ~y=270 — not from the top of the page).
- It descends straight down the single cable.
- The container is visually identical to the other containers on the ship (52×32 plain rect + stroke) but filled bright yellow (`#f1c40f`) to mark it as the special steel house module.
- A small dark spreader bar sits on top for realistic crane attachment.
- It lands perfectly in the gap on the ship's deck.

The established 3 short lines of text are positioned lower (top: 55%) so they do not obstruct the mechanical action in the upper half of the frame.

**Implementation & tech notes specific to this scene**
- Framer Motion (`useScroll` + `useTransform`) is used only for the overall scroll progress value.
- All animated SVG elements (the three wave layers + the lowering container + the single cable) use **plain elements + refs + direct `setAttribute('transform' / 'y2')`**. This was mandatory because `motion.g` / `motion.line` with `transform` props repeatedly caused either no visible/DOM updates in the browser or the element "flying off" to the absolute top-left of the page as if it were an HTML absolutely-positioned item.
- Continuous wave rocking is completely independent of scroll (RAF + elapsed time). The crane lowering is tightly coupled to scroll progress for a cinematic, user-controlled feel.
- Heavy reliance on the user providing cropped screenshots + precise verbal feedback for rapid visual iteration (amplitudes "too crazy", wave baseYs for "longer downwards", color similarity, ship scale, container size/position/color, text placement, presence of dock/shore, single cable, start-from-crane-top, yellow + "same as the rest").
- The scene gives a satisfying sense of a real port loading operation with generous, deliberate scroll pacing.

3. **Crossing the Ocean — Pacific**
   The loaded ship on the vast ocean, containers (including the house modules) stacked high.
   Slow, epic journey feel.
   Possible effects: gentle ship roll + parallax sea layers, sea spray/foam particles (canvas), weather (subtle rain or sun glint).
   Text about the weeks at sea and the protection of the cargo.

4. **Unloading in the USA — American Port**
   Ship docked. Giant cranes lifting the modules off the ship onto the dock or directly onto trucks/rail.
   Sense of arrival.
   Possible effects: chains, hooks, dust on lift/land, port activity.
   Text about customs, transfer to land transport.

5. **Transported on Truck — Cross-Country**
   Specialized flatbed trucks carrying the oversized panels across American highways and landscapes (plains → mountains → whatever feels right).
   Convoy feel, road motion.
   Possible effects: dust kicked up, wind, road parallax (lines and landscape layers moving at different speeds), occasional passing scenery.
   Text about the long inland journey.

6. **Unloaded on Land — Building Site**
   Trucks arrive at a prepared site. Cranes or forklifts carefully unloading the panels next to the foundation.
   Precise, almost ceremonial placement.
   Possible effects: dust on landing, careful positioning, first sense of the house footprint.
   Text about arrival at the final location.

7. **Built Into Your Home — Assembly**
   The two-story modern house rising. Panels being lifted, aligned, and bolted together. Frame going up, modern clean architecture appearing (large glass, steel details, etc.).
   Progressive "coming together" — satisfying connections, welding/bolting moments.
   Possible effects: more welding sparks (similar language to factory but construction-scale), dust, workers for scale, final reveal.
   Text about speed/precision of prefab steel construction and the finished modern house.

**Current Implementation Notes (Factory Scene as Reference)**

- Plates: two SVG rects with internal framing lines + metal gradients for shine. They translate in from sides and stop exactly at the center seam.
- Text: 3 short lines inside an SVG foreignObject (so the plate fills can literally paint over it when the plates meet).
- Laser: thick red vertical beam that spans the full plate height (y from plate top to bottom, no gaps). Bright moving capsule head travels from bottom to top. Final sealed seam remains visible.
- Particles: canvas layer. Once the laser is active, constant emission of red sparks from the exact current head position. They fly outward (mostly horizontal + some vertical), gravity pulls them down, they accumulate at the bottom of the viewport (forced to full visual height for mobile), then fade out after a few seconds. Sparks keep animating constantly while the phase is live (looped time value + scroll progress).
- Scroll: very tall wrapper (hundreds of vh) + sticky viewport so you have real control and can see the laser finish + particle pile-up with buffer.
- No raster images left in the active project (all vector + canvas particles).
- Mobile: text wraps, canvas floor uses visualViewport/innerHeight so accumulation reaches the true bottom, no fragile assumptions.

**Principles Going Forward**

- Keep the "things come together + energy effect + particles fly/collect/disappear" language where it fits.
- SVG for the beautiful mechanical/structural parts.
- Canvas only when we need organic, constant, physics-y particle behavior (sparks, embers, dust, spray, etc.).
- Text is short, centered, and gets covered/sealed by the main action.
- Generous scroll real estate so the user can take their time.
- Each stage should feel distinct but part of one cohesive journey.
- Clean project — only active scene code + this plan. No leftover generated reference pics or old experiments.

**Next**
When ready, we'll start Scene 2 (Port Loading) using the same stack and the same "deliberate scroll + mechanical coming-together + particle life" direction.
(Currently: waves background for Scene 2 is implemented with continuous 3-layer rocking + slide-in. Used direct `useAnimationFrame` + `el.setAttribute('transform', 'translate(0, N)')` on the real <g> and <path> DOM nodes because Framer Motion's `transform` prop on motion.path/g was not producing visible/DOM updates in browser+inspector despite the values changing and manual `transform: translate` working.)

This document is now the compact source of truth. We can evolve it as we build each scene.
