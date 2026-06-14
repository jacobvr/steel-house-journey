# Grok.md — Lessons Learned (Steel House Journey Parallax Demo)

Short record of what actually worked, what didn't, and the hard-won fixes while building the Factory + Ship Loading scenes.

## 1. Framer Motion + SVG transforms are fragile and often invisible
- `motion.path`, `motion.g`, `motion.line` with a `transform` prop frequently did **not** update the actual DOM attribute or the visual rendering in the browser/DevTools, even when the underlying motion value was clearly changing.
- Manually typing `transform: translate(0, -Npx)` directly on the element in Chrome DevTools instantly moved the wave or container.
- This broke both the 3-layer ocean rocking and the crane-lowered container (it would either stay static or "fly off" to the absolute top-left of the entire browser page as if it were an HTML element with `position: absolute`).
- **The pattern that finally worked**: plain `<g ref>`, `<path ref>`, `<line ref>` + `el.setAttribute('transform', \``translate(0, ${val})\``)` (or `setAttribute('y2', ...)`) driven from a motion value's `.on('change')` callback or a `requestAnimationFrame` loop. This is now the default for any important animated SVG in the project. The waves use an independent `performance.now()` RAF; the crane uses scroll progress but still direct attributes.

## 2. The container that "flew off the screen"
- When we used `<motion.g transform={...}>` for the yellow module being lowered, it would appear at the top-left corner of the whole page instead of inside the SVG scene attached to the crane cable.
- The rope looked empty in screenshots even though the math was correct.
- Root cause was the same Framer SVG transform handling escaping the SVG coordinate system.
- Fix: switched to the direct ref + setAttribute approach above. The little container instantly snapped to the end of the rope where it belonged.

## 3. User screenshots + precise verbal feedback beat abstract descriptions
- Almost every visual win came from the user pasting a cropped screenshot + a short sentence:
  - "amplitude and movement is too crazy" → reverted to tiny original numbers (12/7/4) + natural frequencies.
  - "make them longer downwards so that i don't see the edges" → lowered + spread the wave baseYs dramatically and added the gray dock.
  - "two of these look too similar" + "make the darkest even darker, or green tint" → wave color tweaks.
  - "ship has to be half the size, look like a ship, red, at least 20 containers" → complete ship redesign (pointed bow, bridge, funnel, many small stacks).
  - "crane has to be on a shore, right-most side. only one cable. start from the top of the crane... simple vertical... same container as the rest but in yellow" → shore rect, single cable, fixed trolley, pure vertical laser-style drop, small plain yellow rect (52×32, same stroke as the others on deck) with spreader.
- This tight loop (code → screenshot → one-sentence feedback → tweak) was dramatically more effective than long written specs.

## 4. Scroll-driven vs continuous animations need different drivers
- Waves need to feel alive *all the time* → independent RAF + elapsed time (never tied to scroll).
- The crane lowering needs to feel deliberately user-controlled → tightly bound to scroll progress with a generous range (0.18–0.82).
- Short repeating `animate()` loops on motion values produced visible jarring resets; the long linear "rockAnim to 1M over 1M seconds" trick was an earlier workaround that we eventually replaced with direct time.

## 5. Other practical lessons
- Always do a real hard refresh (Cmd/Ctrl + Shift + R). Vite HMR frequently missed SVG attribute, Framer value, or transform changes.
- The `.description` HTML overlay can easily cover the mechanical action — we moved it from top 32% down to 55% once the crane/cable lived in the upper half.
- SVG `transform` attribute does **not** accept "px" (unlike CSS `transform`).
- Very tall wrappers (1000vh) + sticky `.scene-viewport` + wide progress ranges give the luxurious "Apple" feeling of control.
- Keep the project brutally clean. All previous generated PNGs, archives, old v1 experiments, and unused RobotArm code were deleted.
- When something feels off, the fastest debug is: open DevTools, find the actual SVG element, and manually edit the attribute. If manual works and your code doesn't, you have a binding/Framer/SVG problem.

## What felt great in the end
- The direct-attribute pattern made both the gentle waves and the satisfying vertical crane drop feel solid and reliable.
- Consistent visual language (the same steel framing language from the factory plates reappears on the ship containers; the yellow one is the special module).
- The user could take their time and "drive" the loading with the scroll — exactly the feeling we wanted.

These lessons (especially "just use setAttribute on plain SVG elements") will be carried forward for the ocean crossing, unloading, truck, and final house assembly scenes.

---

*This demo was built iteratively with heavy visual feedback. The code is intentionally small and direct where it needs to be.*