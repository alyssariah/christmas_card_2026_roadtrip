// ─────────────────────────────────────────────────────────────────────────────
// The road trip. The car starts at `home` (or at the first stop when `home` is
// null) and drives to each stop in order as you scroll; each stop shows a
// swipeable gallery of its photos, plus a title and story.
//
// TO FILL IN for each stop:
//   1. Put photos in public/photos/<stop>/ (about 1400px on the long edge, JPG).
//   2. List them in `photos`; each `caption` is shown under the photo and read
//      out as its alt text, so describe what's in it.
//   3. Write the `title` and a sentence or two in `story`.
// Coordinates come from photo GPS where it existed; adjust lat/lon freely.
// ─────────────────────────────────────────────────────────────────────────────

export type Photo = {
  src: string // path under public/
  caption: string // shown under the photo and used as alt text
}

export type Stop = {
  place: string // shown on the map pin
  region: string // state / province
  lat: number
  lon: number
  title: string
  story: string // a sentence or two shown under the title; leave '' to hide
  photos: Photo[] // first photo shows first
  date?: string // optional, e.g. "2026-06" → "June 2026"
}

// Pittsburgh is the first stop (it has photos), so there's no separate home pin.
export const home: { place: string; region: string; lat: number; lon: number } | null = null

const photo = (src: string, caption: string): Photo => ({ src: `photos/${src}`, caption })

export const stops: Stop[] = [
  {
    place: 'Pittsburgh', region: 'PA', lat: 40.4406, lon: -79.9959, date: '2026-02',
    title: 'Pittsburgh',
    story: 'Brian and Tolkien put in hours of work, and in February Tolkien was officially certified as a Search and Rescue dog. In March, we packed up the car and trailer and pointed ourselves west.',
    photos: [
      photo('pittsburgh/brian-and-tolkien.jpg', 'Brian and Tolkien at Search and Rescue'),
      photo('pittsburgh/tolkien-search-and-rescue.jpg', 'Tolkien, officially a certified Search and Rescue dog'),
      photo('pittsburgh/start-trip.jpg', 'Packed up the car, the trailer and the dogs and pointed it west'),
      photo('pittsburgh/start-trip-2.jpg', 'A sleepy pup in the back seat, settling in for the drive'),
    ],
  },
  {
    place: 'Nashville', region: 'TN', lat: 36.1627, lon: -86.7816, date: '2026-03',
    title: 'Nashville',
    story: "We came to Nashville to see if we'd want to live here. Alyssa's work was going in person, so she spent the week going into the office to try it out, while Brian worked remotely from the hotel with the dogs. We got to see a beautiful spring in Nashville.",
    photos: [
      photo('nashville/nashville.jpg', 'Centennial Park'),
      photo('nashville/nashville-hotel.jpg', 'Brian working remotely from the hotel with the dogs'),
      photo('nashville/nashville-spring.jpg', 'Spring blossoms in Nashville'),
    ],
  },
  {
    place: 'Hot Springs', region: 'AR', lat: 34.5037, lon: -93.0552, date: '2026-03',
    title: 'Hot Springs',
    story: 'We stopped in Hot Springs for a night, took the dogs on a hike and tried the local Hot Springs root beer.',
    photos: [
      photo('hot-springs/hot-springs.jpg', 'Hiking above Hot Springs'),
      photo('hot-springs/hot-springs-camp.jpg', 'Evening at camp in Hot Springs with the dogs'),
    ],
  },
  {
    place: 'Dallas', region: 'TX', lat: 32.7767, lon: -96.797, date: '2026-03',
    title: 'Dallas',
    story: 'We spent a week at a campground right next to a lake, fully working remotely from a tent with our two dogs. Only two weeks into the trip we had our first repair: Brian had to fix our brake lights! It was nice to have a week on the water, kayaking and playing in the lake in the evenings.',
    photos: [
      photo('dallas/dallas.jpg', 'Dallas'),
      photo('dallas/dallas-kayaking.jpg', 'Kayaking in Dallas'),
      photo('dallas/dallas-remote-work.jpg', 'Working remotely in Dallas'),
      photo('dallas/tolkien-remote-working.jpg', 'Tolkien clocking in at the tent office'),
      photo('dallas/dallas-brake-lights-fix.jpg', 'Brian under the trailer fixing the brake lights, two weeks in'),
    ],
  },
  {
    // Dispersed camping off Redington Road, east of Tucson. Nudge lat/lon to your exact spot.
    place: 'Redington Pass', region: 'AZ', lat: 32.29, lon: -110.6, date: '2026-04',
    title: 'Redington Pass',
    story: 'We camped for a week completely off grid at a dispersed camping spot, and the dogs loved the freedom. We also drove the back way up Mount Lemmon and spent Easter Sunday at the top. The drive was absolutely stunning.',
    photos: [
      photo('tucson/tucson-off-grid-camp.jpg', 'Our off-grid camp at Redington Pass'),
      photo('tucson/tucson-camp-dogs.jpg', 'The dogs enjoying their freedom at camp'),
      photo('tucson/tucson-work-remote.jpg', 'Working remotely from camp'),
      photo('tucson/mt-lemmon-drive.jpg', 'Driving the back way up Mount Lemmon'),
      photo('tucson/mt-lemmon-easter.jpg', 'Easter Sunday at the top of Mount Lemmon'),
    ],
  },
  {
    place: 'Kartchner Caverns', region: 'AZ', lat: 31.8375, lon: -110.348, date: '2026-04',
    title: 'Kartchner Caverns',
    story: 'We got the whole family together to camp for a night, dogs included. It was so much fun getting everyone together!',
    photos: [
      photo('tucson/family-reunion-walk.jpg', 'A family walk at the reunion at Kartchner Caverns'),
      photo('tucson/family-reunion-cook.jpg', 'Cooking for the family reunion'),
      photo('tucson/reunion-dogs.jpg', 'At this family get-together, the dogs outnumbered the kids'),
      photo('tucson/tucson-family-reunion.jpg', "Family reunion at the Murphy's"),
    ],
  },
  {
    place: 'Sedona', region: 'AZ', lat: 34.8697, lon: -111.761, date: '2026-04',
    title: 'Sedona',
    story: 'We spent a week in Sedona and took time off to backpack, hike, mountain bike and off-road. Our dogs were so tired by the end of our stay!',
    photos: [
      photo('sedona/sedona.jpg', 'Good food with even better views'),
      photo('sedona/sedona-tolkien.jpg', 'Tolkien striking a pose with the red rocks'),
      photo('sedona/sedona-hike.jpg', 'Hiking the red rocks'),
      photo('sedona/sedona-crash.jpg', 'River, pooped after backpacking'),
      photo('sedona/sedona-offroad.jpg', "Off-roading in a side-by-side on the Devil's Staircase"),
      photo('sedona/sedona-with-kayla.jpg', "Meeting up with Brian's old friend Kayla"),
    ],
  },
  {
    place: 'Grand Canyon', region: 'AZ', lat: 36.0544, lon: -112.1401, date: '2026-04',
    title: 'Grand Canyon',
    story: 'We stopped at the Grand Canyon for a night, found a campsite last minute and walked the rim with the dogs.',
    photos: [
      photo('grand-canyon/tolkien-grand-canyon.jpg', 'Tolkien sitting pretty at the Grand Canyon rim'),
    ],
  },
  {
    place: 'Lees Ferry', region: 'AZ', lat: 36.8653, lon: -111.588, date: '2026-04',
    title: 'Lees Ferry',
    story: 'We stayed a night on the Colorado River. The dogs played fetch in the freezing cold water, and we enjoyed the views from our site.',
    photos: [
      photo('page/colorado-river.jpg', 'The Colorado River'),
      photo('page/fetching-colorado-river.jpg', 'Playing fetch in the Colorado River'),
      photo('page/river-page.jpg', 'River at Lees Ferry'),
    ],
  },
  {
    place: 'Horseshoe Bend', region: 'AZ', lat: 36.879, lon: -111.5104, date: '2026-04',
    title: 'Horseshoe Bend',
    story: 'We stopped to do the short walk out to Horseshoe Bend. The dogs got a little close to the edge!',
    photos: [photo('page/horseshoe-bend.jpg', 'Horseshoe Bend')],
  },
  {
    place: 'Alstrom Point', region: 'UT', lat: 37.0544, lon: -111.3601, date: '2026-04',
    title: 'Alstrom Point',
    story: 'We rock crawled out to a spot to camp for the night. The views were beautiful!',
    photos: [
      photo('lake-powell/lake-powell-overland.jpg', 'Overlanding out to Alstrom Point'),
      photo('lake-powell/lake-powell-overlook.jpg', 'Looking out over Lake Powell from Alstrom Point'),
      photo('lake-powell/lake-powell-river.jpg', 'River at Alstrom Point'),
    ],
  },
  {
    place: 'Lone Rock Beach', region: 'UT', lat: 37.0161, lon: -111.5446, date: '2026-04',
    title: 'Lone Rock Beach',
    story: "We stayed a week at Lone Rock Beach, camped right on the sand, and Brian and I remembered how much we dislike sand. It was a cool spot: we kayaked with the dogs in the evenings, and Brian found a few trails to off-road on. We only got stuck in the sand once, and Brian ended up pulling another car off the beach with our recovery gear.",
    photos: [
      photo('lake-powell/lone-rock-camping.jpg', 'Camping at Lone Rock Beach'),
      photo('lake-powell/lone-rock-stuck.jpg', 'Stuck in the sand at Lone Rock'),
    ],
  },
  {
    // From the photo's GPS, on the Lake Powell side of Antelope Canyon.
    place: 'Antelope Canyon', region: 'AZ', lat: 36.9512, lon: -111.4391, date: '2026-05',
    title: 'Antelope Canyon',
    story: "Before we left southern Utah, we kayaked Antelope Canyon with the dogs. Eventually the water ends and you can hike the rest of the slot canyon. Another really cool experience we'd highly recommend!",
    photos: [
      photo('lake-powell/antelope-canyon.jpg', 'Antelope Canyon'),
      photo('lake-powell/alyssa-antelope-kayaking.jpg', 'Alyssa kayaking into Antelope Canyon'),
      photo('lake-powell/slot-canyon-hiking.jpg', 'Hiking the slot canyon with the dogs'),
    ],
  },
  {
    place: 'Deer Creek', region: 'UT', lat: 40.4097, lon: -111.5047, date: '2026-05',
    title: 'Deer Creek Campground',
    story: 'We stayed a week at Deer Creek Campground and met up with siblings. Such a beautiful campground!',
    photos: [photo('utah/utah-camping.jpg', 'Our site at Deer Creek Campground')],
  },
  {
    place: 'Grand Teton', region: 'WY', lat: 43.7904, lon: -110.6818, date: '2026-05',
    title: 'Grand Teton',
    story: 'We drove through the Tetons and found a beautiful campground by a lake. We enjoyed the view while we sipped ginger beer and warmed up soup.',
    photos: [
      photo('tetons/teton-camping.jpg', 'Camping in the Tetons'),
      photo('tetons/teton-dinner.jpg', 'Dinner with a view of the Tetons'),
    ],
  },
  {
    place: 'Yellowstone', region: 'WY', lat: 44.4605, lon: -110.8281, date: '2026-05',
    title: 'Yellowstone',
    story: 'We drove through Yellowstone on a Sunday and enjoyed stopping at a few spots where the dogs could get out and stretch their legs.',
    photos: [photo('yellowstone/yellowstone.jpg', 'Yellowstone')],
  },
  {
    place: 'Bozeman', region: 'MT', lat: 45.677, lon: -111.0429, date: '2026-05',
    title: 'Bozeman',
    story: "We stayed a week on a Montana farm. This was Alyssa's least favorite week: it was cold and rainy, and Brian set our kitchen on fire. But overall, Montana was a beautiful place.",
    photos: [
      photo('montana/dogs-montana-farm.jpg', 'The dogs on a Montana farm'),
      photo('montana/dogs-farm-running.jpg', 'The dogs running on the farm'),
      photo('montana/montana-camping.jpg', 'Camping in Montana'),
    ],
  },
  {
    place: 'Glacier', region: 'MT', lat: 48.5285, lon: -113.9878, date: '2026-05',
    title: 'Glacier National Park',
    story: "Glacier was a weekend stop, and we loved it more than we thought we would. We kayaked Lake McDonald with the dogs and stayed at the Glacier KOA, where we had huckleberry-flavored everything. Such a cool place!",
    photos: [
      photo('glacier-mt/glacier.jpg', 'Glacier National Park'),
      photo('glacier-mt/glacier-kayaking.jpg', 'Kayaking on Lake McDonald'),
    ],
  },
  {
    place: 'Glacier (Canada)', region: 'BC', lat: 51.3014, lon: -117.5197, date: '2026-05',
    title: 'Glacier National Park of Canada',
    story: "Glacier National Park of Canada was our first stop after we crossed the border. We found a campground for the night before driving on to Banff. The mountains here were just stunning.",
    photos: [
      photo('glacier-canada/canada-glacier-view.jpg', 'The view in Glacier National Park of Canada'),
      photo('glacier-canada/canada-glacier.jpg', 'Glacier National Park of Canada'),
    ],
  },
  {
    place: 'Banff', region: 'AB', lat: 51.1784, lon: -115.5708, date: '2026-06',
    title: 'Banff',
    story: "Banff was our 8-year anniversary! We found off-leash dog parks, met up with Uncle Gary and Aunt Becky, Alyssa ran the Banff 10K, and we enjoyed so many beautiful views. Banff will always be one of our favorite spots, and the dogs absolutely loved it.",
    photos: [
      photo('banff/banff-anniversary.jpg', 'Our 8-year anniversary in Banff'),
      photo('banff/banff.jpg', 'Banff'),
      photo('banff/banff-2.jpg', 'Banff'),
      photo('banff/gary-becky-banff.jpg', 'With Uncle Gary and Aunt Becky in Banff'),
      photo('banff/banff-3.jpg', 'Banff'),
      photo('banff/banff-run-becky.jpg', 'Running with Becky'),
      photo('banff/banff-half-marathon.jpg', 'Alyssa running the Banff 10K'),
      photo('banff/banff-4.jpg', 'Banff'),
      photo('banff/jasper.jpg', 'Jasper'),
      photo('banff/lake-louise.jpg', 'Lake Louise'),
    ],
  },
  {
    place: 'Brooklyn', region: 'NY', lat: 40.6782, lon: -73.9442, date: '2026-09',
    title: 'Brooklyn',
    story: "Brian took an on-site job at a startup in Brooklyn, so we booked it home, sold our house in Pittsburgh and moved to NYC. It's quite different scenery from being off grid in the woods, but it's beautiful in its own ways, and we're still finding ways to get out into nature on the weekends. Come visit us in NYC!",
    photos: [
      photo('nyc/new-york-city.jpg', 'Our new apartment in New York'),
      photo('nyc/nyc-mom.jpg', 'With Mom in New York'),
      photo('nyc/delaware-water-gap.jpg', 'A fall weekend escape to the Delaware Water Gap'),
      photo('nyc/delaware-water-gap-2.jpg', 'Trading city streets for fall colors and trails'),
      photo('nyc/catskills.jpg', 'Getting our nature fix in the Catskills this fall. Hopefully the dogs will forgive us for the city if we keep getting them out when we can!'),
    ],
  },
]

export const card = {
  year: 2026,
  from: 'Alyssa, Brian, River & Tolkien',
  subtitle: 'Follow along on our road trip',
  closing: 'Wishing you a cozy Christmas and a happy new year.',

  // The year-in-review letter on the closing screen, after the last stop.
  // DRAFT written from the stop stories above: rewrite it in your own words.
  // Each string in `paragraphs` is one paragraph.
  letter: {
    greeting: 'Dear friends and family,',
    paragraphs: [
      'What a year! It started with Tolkien becoming a certified Search and Rescue dog in February. Then in March we packed up the car and the trailer, loaded up River and Tolkien and pointed ourselves west, working remotely as we went.',
      'Over the next six months we worked from tents, campgrounds and the odd hotel. We camped off grid in Arizona, on the sand at Lake Powell and on a farm in Montana, got the whole family together at Kartchner Caverns, kayaked Antelope Canyon and Lake McDonald, and celebrated our 8-year anniversary in Banff. There were a few bumps along the way too: brake lights to fix, a car stuck in the sand and one small kitchen fire.',
      'Most of all we loved the time together, with the dogs, and with all the family and friends who met up with us along the way.',
      "In September Brian started a new job in Brooklyn, so we sold our house in Pittsburgh and moved to New York City. It's a big change of scenery, but we're still getting out into nature on the weekends, and we'd love for you to come visit.",
    ],
    signature: 'Love, Alyssa & Brian',
  },

  youtube: { name: 'Life Off Leash', url: 'https://www.youtube.com/@LifeOffLeash' },
}
