# Wheel of Misfortune

A single page prize wheel. Drag it (mouse or touch) and release to fling it, or press
SPIN. Friction slows the wheel down and wherever it stops is your misfortune.

Segments are managed entirely in the browser: the list starts empty, you add them in
the editor, and they persist in `localStorage`. No backend, deployable as static files.

## Stack

- Vue 3 + Vite + TypeScript
- SVG rendering with a custom `requestAnimationFrame` friction model (no canvas kit)
- Vitest + `@vue/test-utils` (jsdom)

## Commands

```bash
npm install
npm run dev        # dev server
npm test           # unit tests
npm run lint       # eslint --fix
npm run build      # typecheck + production build into dist/
npm run preview    # serve the production build
```

## Structure

- `src/lib/geometry.ts` — pure angle/wedge math (pointer angle, segment lookup)
- `src/lib/physics.ts` — pure spin decay (exponential + Coulomb friction)
- `src/lib/sound.ts` — WebAudio tick click
- `src/composables/useSegments.ts` — segment CRUD + localStorage persistence
- `src/composables/useSpin.ts` — drag/fling/friction loop, ticks, winner
- `src/components/` — `Wheel`, `Wedge`, `Pointer`, `SpinControls`, `SegmentEditor`

## Design notes

- Angles: 0° points up, clockwise is positive, `segmentAtAngle()` maps wheel rotation
  to the segment under the top pointer. Winner detection is pure arithmetic, so the
  announced result always matches the visual state.
- Release velocity is sampled from the most recent drag samples; the spin decays
  exponentially plus a constant friction term so it always comes to rest.
- `prefers-reduced-motion` shortens the spin and disables the pointer bounce.
