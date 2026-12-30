/**
 * Shared normalized pointer store updated once by Interactions.tsx.
 * Eliminates duplicate window pointermove listeners across HeroScene, cards, and tilt surfaces.
 */
export const pointerState = { x: 0, y: 0, clientX: 0, clientY: 0 };
