// Shared scroll position, read every frame by the 3D scene without React re-renders.
// `t` counts screens scrolled: 0 = intro (home), 1..N = stops, N+1 = closing.
export const scroll = { t: 0 }
