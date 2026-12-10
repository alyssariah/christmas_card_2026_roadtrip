// ─────────────────────────────────────────────────────────────────────────────
// The road trip. The car starts at `home` and drives to each stop in order as
// you scroll; each stop shows its photo, caption and story.
//
// TO FILL IN for each stop:
//   1. Put the photo in public/photos/ (about 1400px on the long edge, JPG).
//   2. Set `photo`, `title`, `story` and `caption` (and `date` if you like).
//   3. Delete `placeholder: true` (it shows a "placeholder" tag on the page).
// Coordinates are already set; adjust lat/lon if you stayed somewhere specific.
// To start at the first stop instead of home, set `home` to null.
// ─────────────────────────────────────────────────────────────────────────────

export type Stop = {
  place: string // shown on the map pin
  region: string // state / province
  lat: number
  lon: number
  title: string
  story: string
  photo: string // path under public/
  caption?: string
  date?: string // optional, e.g. "2026-06" → "June 2026"
  placeholder?: boolean
}

export const home: { place: string; region: string; lat: number; lon: number } | null = {
  place: 'Pittsburgh',
  region: 'PA',
  lat: 40.4406,
  lon: -79.9959,
}

const P = 'A sentence or two about this stop.'

export const stops: Stop[] = [
  { place: 'Nashville', region: 'TN', lat: 36.1627, lon: -86.7816, title: 'Nashville', story: P, caption: 'Photo caption', photo: 'photos/placeholders/tolkien_01.jpg', placeholder: true },
  { place: 'Dallas', region: 'TX', lat: 32.7767, lon: -96.797, title: 'Dallas', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2025_03_launch.jpg', placeholder: true },
  { place: 'Tucson', region: 'AZ', lat: 32.2226, lon: -110.9747, title: 'Tucson', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2023_06_rome_09.jpg', placeholder: true },
  { place: 'Sedona', region: 'AZ', lat: 34.8697, lon: -111.761, title: 'Sedona', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2022_08_kinua_bridge_02.jpg', placeholder: true },
  { place: 'Grand Canyon', region: 'AZ', lat: 36.0544, lon: -112.1401, title: 'Grand Canyon', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2024_06_dolomites_09.jpg', placeholder: true },
  { place: 'Lone Rock', region: 'UT', lat: 37.0161, lon: -111.5446, title: 'Lone Rock', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2022_12_new_zealand_10.jpg', placeholder: true },
  { place: 'Yellowstone', region: 'WY', lat: 44.4605, lon: -110.8281, title: 'Yellowstone', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2025_08_olympic_01.jpg', placeholder: true },
  { place: 'Glacier', region: 'MT', lat: 48.5285, lon: -113.9878, title: 'Glacier National Park', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2024_11_tolkien_01.jpg', placeholder: true },
  { place: 'Banff', region: 'AB', lat: 51.1784, lon: -115.5708, title: 'Banff', story: P, caption: 'Photo caption', photo: 'photos/placeholders/2024_06_dolomites_09.jpg', placeholder: true },
]

export const card = {
  year: 2026,
  from: 'Alyssa, Brian, River & Tolkien',
  subtitle: 'Follow along on our road trip',
  closing: 'Wishing you a cozy Christmas and a happy new year.',
}
