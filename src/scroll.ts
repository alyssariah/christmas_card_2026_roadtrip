// Shared scroll position, read every frame by the 3D scene without React re-renders.
// `t` counts screens scrolled: 0 = intro (home), 1..N = stops, N+1 = closing.
export const scroll = { t: 0 }

// Scroll to screen k (0 = intro, i + 1 = stop i, N + 1 = closing). Used by the stop dots and the map pins.
export const scrollToScreen = (k: number) => window.scrollTo({ top: k * window.innerHeight, behavior: 'smooth' })

// The clear band of the intro and closing screens, between the title and the buttons, as fractions
// of the screen height from the top. The page measures it; the camera fits the overview map into it.
export const overviewBand = { top: 0.3, bottom: 0.85, version: 0 }
