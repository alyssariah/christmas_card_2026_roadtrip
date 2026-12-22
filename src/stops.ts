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
    story: "After a few hundred hours of training from the time Tolkien was 3 months old, Brian and Tolkien were certified as a Search and Rescue team in February, making Tolkien one of the youngest dogs on the team to earn the certification! And yes, he really is that good. In March we put his training, and our lives in Pittsburgh, on hold, packed up the car and trailer, and headed out on the trip we'd been planning for almost a year.",
    photos: [
      photo('pittsburgh/brian-and-tolkien.jpg', 'Brian and Tolkien at their certification test, right after a huge snowstorm'),
      photo('pittsburgh/tolkien-search-and-rescue.jpg', 'Tolkien will work for hours so he can play his favorite game: fetch'),
      photo('pittsburgh/start-trip.jpg', 'The dogs, ready to hit the road'),
      photo('pittsburgh/start-trip-2.jpg', 'River, trying so hard to stay awake to see where we were going'),
    ],
  },
  {
    place: 'Nashville', region: 'TN', lat: 36.1627, lon: -86.7816, date: '2026-03',
    title: 'Nashville',
    story: "We came to Nashville to see if we'd want to live here. Alyssa's work was going in person, so she spent the week going into the office to try it out, while Brian worked remotely from the hotel with the dogs. We got to see a beautiful spring in Nashville.",
    photos: [
      photo('nashville/nashville.jpg', 'Centennial Park'),
      photo('nashville/nashville-hotel.jpg', 'Our dogs are now extremely accustomed to hotel life'),
      photo('nashville/nashville-spring.jpg', 'The start of a two-month-long spring'),
    ],
  },
  {
    place: 'Hot Springs', region: 'AR', lat: 34.5037, lon: -93.0552, date: '2026-03',
    title: 'Hot Springs',
    story: 'We stopped in Hot Springs for a night, took the dogs on a hike and tried the local Hot Springs root beer.',
    photos: [
      photo('hot-springs/hot-springs.jpg', 'Friendly reminder: always carry out your dog\'s poop!'),
      photo('hot-springs/hot-springs-camp.jpg', 'Evening at camp in Hot Springs with the dogs'),
    ],
  },
  {
    place: 'Dallas', region: 'TX', lat: 32.7767, lon: -96.797, date: '2026-03',
    title: 'Dallas',
    story: 'We spent a week at a campground right next to a lake, fully working remotely from a tent with our two dogs. Only two weeks into the trip we had our first repair: Brian had to fix our brake lights! It was nice to have a week on the water, kayaking and playing in the lake in the evenings. We also got to meet up with Brian\'s college roommate Karl and his family for a chilly evening around the campfire.',
    photos: [
      photo('dallas/dallas.jpg', 'A view of our kitchen, solar panels, and Starlink. A bit messy, but it works!'),
      photo('dallas/dallas-kayaking.jpg', 'Alyssa was adamant about bringing kayaks on the trip, so we bought folding ones and made it work!'),
      photo('dallas/dallas-remote-work.jpg', 'Putting in a 40+ hour workweek from a tent. Had to include a couch for the dogs.'),
      photo('dallas/tolkien-remote-working.jpg', 'Tolkien clocking in at the tent office'),
      photo('dallas/dallas-brake-lights-fix.jpg', 'Part of the joys of overlanding: fixing stuff you break. Fortunately, Brian had 2 days off from work to fix our brake lights.'),
    ],
  },
  {
    // Dispersed camping off Redington Road, east of Tucson. Nudge lat/lon to your exact spot.
    place: 'Redington Pass', region: 'AZ', lat: 32.29, lon: -110.6, date: '2026-04',
    title: 'Redington Pass',
    story: 'Our first week completely off-grid, and it was amazing! The warm Arizona sun kept our battery charged as we clocked in a full week of work, with an unlimited Starlink plan allowing us to hop onto video calls without a hitch. Brian would just move to the tailgate when our meetings overlapped. We stocked our fridge full of cold drinks to save on water, and even got to take a hot shower in the middle of the desert! River started making it her job to scout the perimeter of our camp every day. Neither dog was a fan of the neighborhood cows. We wrapped up the week by towing the trailer up a rugged back road to the top of Mount Lemmon, getting a cookie at the Cookie Cabin (which River managed to steal), and watching the sunset over the desert from the top of the mountain.',
    photos: [
      photo('tucson/tucson-off-grid-camp.jpg', 'Nestled in a grove of trees in the desert'),
      photo('tucson/redington-camp-aerial.jpg', "Brian's drone shot of our first boondocking spot"),
      photo('tucson/tucson-camp-dogs.jpg', 'River and Tolkien, in a Western standoff'),
      photo('tucson/tucson-work-remote.jpg', 'A view of our work setup. Everything was powered by our solar panels and batteries, thanks to Brian\'s electrical wizardry.'),
      photo('tucson/saguaro.jpg', 'Brian pretending to be a landscape photographer'),
      photo('tucson/mt-lemmon-drive.jpg', 'Putting the trailer through its paces on the drive up Mount Lemmon'),
      photo('tucson/mt-lemmon-easter.jpg', 'Easter Sunday at the top of Mount Lemmon'),
    ],
  },
  {
    place: 'Kartchner Caverns', region: 'AZ', lat: 31.8375, lon: -110.348, date: '2026-04',
    title: 'Kartchner Caverns',
    story: 'We got the whole Murphy family together to camp for a night, dogs included. It was so much fun getting everyone together!',
    photos: [
      photo('tucson/family-reunion-walk.jpg', "The Murphy clan has no concept of a relaxing vacation. If it's not a 4K, it's at least a family walk."),
      photo('tucson/family-reunion-cook.jpg', 'Our trailer became the hangout and food-prep spot. We made grown-up grilled cheese sandwiches on our camp stove.'),
      photo('tucson/reunion-dogs.jpg', 'The best reunions are the ones where the dogs outnumber the kids'),
      photo('tucson/tucson-family-reunion.jpg', "The whole group back at Alyssa's parents' house"),
    ],
  },
  {
    place: 'Sedona', region: 'AZ', lat: 34.8697, lon: -111.761, date: '2026-04',
    title: 'Sedona',
    story: 'We spent a week in Sedona and took time off to backpack, hike, mountain bike and off-road. River wore herself out on our backpacking trip, mostly because she was determined to take every single "side quest" along the way. So much amazing scenery, great food, and time visiting with old friends.',
    photos: [
      photo('sedona/sedona.jpg', 'Good food with even better views'),
      photo('sedona/sedona-tolkien.jpg', 'Tolkien striking a pose with the red rocks'),
      photo('sedona/tolkien-creek.jpg', 'Tolkien cooling off in the creek'),
      photo('sedona/sedona-hike.jpg', 'The start of our backpacking trip'),
      photo('sedona/sedona-crash.jpg', 'River, chilling in the tent after exploring everything she could'),
      photo('sedona/sedona-red-dirt-trail.jpg', 'Testing the 4Runner on the Sedona Jeep trails. Brian left Alyssa at camp for this one.'),
      photo('sedona/sedona-offroad.jpg', "Off-roading in a side-by-side on the Devil's Staircase"),
      photo('sedona/sedona-with-kayla.jpg', "Meeting up with Brian's old friend Kayla"),
    ],
  },
  {
    place: 'Grand Canyon', region: 'AZ', lat: 36.0544, lon: -112.1401, date: '2026-04',
    title: 'Grand Canyon',
    story: 'We stopped at the Grand Canyon for a night, found a campsite last minute and walked the rim with the dogs. Brian got to chat about gear and rigs with a few other overlanders staying at the same campground.',
    photos: [
      photo('grand-canyon/tolkien-grand-canyon.jpg', 'Tolkien sitting pretty at the Grand Canyon rim'),
      photo('grand-canyon/alyssa-river-rim.jpg', "Despite growing up in Arizona, this was Alyssa's first time spending a night at the Grand Canyon"),
      photo('grand-canyon/grand-canyon-camp.jpg', 'Our last-minute campsite among the junipers'),
    ],
  },
  {
    place: 'Lees Ferry', region: 'AZ', lat: 36.8653, lon: -111.588, date: '2026-04',
    title: 'Lees Ferry',
    story: 'We stopped at Lees Ferry on the Colorado River for a night and played fetch with the dogs in the freezing cold water. Tolkien is absolutely obsessed with fetch and is way too committed to the game to care about how cold the water is. River mostly just likes to tease her little brother and doesn\'t like it when he gets all the attention.',
    photos: [
      photo('page/colorado-river.jpg', 'For one-night stops, we usually only opened the rooftop tent and set up the kitchen'),
      photo('page/fetching-colorado-river.jpg', "A good example of Tolkien's dedication to the game. Headfirst. All in."),
      photo('page/river-page.jpg', 'The dogs learned to go up and down the ladder to our rooftop tent. River would frequently head up to bed early because she loved the vantage point so much.'),
    ],
  },
  {
    place: 'Horseshoe Bend', region: 'AZ', lat: 36.879, lon: -111.5104, date: '2026-04',
    title: 'Horseshoe Bend',
    story: 'We stopped to do the short walk out to Horseshoe Bend. The dogs got a little close to the edge!',
    photos: [photo('page/horseshoe-bend.jpg', 'Yes, the dogs are on leash, and yes, Brian was pretty nervous about them being this close to the edge')],
  },
  {
    place: 'Alstrom Point', region: 'UT', lat: 37.0544, lon: -111.3601, date: '2026-04',
    title: 'Alstrom Point',
    story: 'Definitely our most epic camping spot of the trip! We drove out to Alstrom Point and camped on the edge of the cliff overlooking Lake Powell, pushing the limits of our trailer and making full use of its 33-inch tires and articulating hitch. After the wind died down, we had a beautiful, quiet evening, ending with everyone curled up in our rooftop tent watching a show on our projector.',
    photos: [
      photo('lake-powell/lake-powell-overland.jpg', 'Our gloomy, windy, but epic campsite at Alstrom Point'),
      photo('lake-powell/lake-powell-overlook.jpg', 'The water levels at Lake Powell were extremely low, which made for some dramatic views'),
      photo('lake-powell/lake-powell-river.jpg', 'River, sporting her Garmin GPS collar, finding the best vantage point she could'),
    ],
  },
  {
    place: 'Lone Rock Beach', region: 'UT', lat: 37.0161, lon: -111.5446, date: '2026-04',
    title: 'Lone Rock Beach',
    story: "We stayed a week at Lone Rock Beach, camped right on the sand, and we both remembered how much we dislike sand (especially when it's hitting you in the face for hours at a time). Despite the wind, it was a cool spot: we kayaked with the dogs in the evenings, and Brian found a few trails to off-road on. We only got stuck in the sand once, and Brian ended up pulling a few cars (including a Bronco) off the beach with our recovery gear.",
    photos: [
      photo('lake-powell/lone-rock-camping.jpg', 'The wind was terrible, but with everything staked down with big anchors, we weathered it pretty well'),
      photo('lake-powell/lone-rock-dusk.jpg', 'Brian, getting a little better at landscape photography'),
      photo('lake-powell/lone-rock-sunset.jpg', 'Most of the campers stayed up on the ridgeline. A few brave souls took their rigs down a hill of soft sand to get closer to the water (you can guess where we were).'),
      photo('lake-powell/lone-rock-stuck.jpg', 'Testing out the traction boards and airing down after hitting a soft patch of sand on road-pressure tires'),
    ],
  },
  {
    // From the photo's GPS, on the Lake Powell side of Antelope Canyon.
    place: 'Antelope Canyon', region: 'AZ', lat: 36.9512, lon: -111.4391, date: '2026-05',
    title: 'Antelope Canyon',
    story: "Before we left southern Utah, we kayaked Antelope Canyon with the dogs. Eventually the water ends and you can hike the rest of the slot canyon. Another really cool experience we'd highly recommend!",
    photos: [
      photo('lake-powell/antelope-canyon.jpg', 'Brian, trying to be cool or something'),
      photo('lake-powell/alyssa-antelope-kayaking.jpg', 'Alyssa, the actual cool person in our marriage'),
      photo('lake-powell/slot-canyon-hiking.jpg', 'Hiking the slot canyon with the dogs'),
    ],
  },
  {
    place: 'Deer Creek', region: 'UT', lat: 40.4097, lon: -111.5047, date: '2026-05',
    title: 'Deer Creek Campground',
    story: 'We stayed a week at Deer Creek Campground and met up with Brian\'s siblings and brand-new niece Heriath! Unfortunately we all suck at taking photos (at least of people) and forgot to get one of the group.',
    photos: [photo('utah/utah-camping.jpg', 'Our site at Deer Creek Campground')],
  },
  {
    place: 'Grand Teton', region: 'WY', lat: 43.7904, lon: -110.6818, date: '2026-05',
    title: 'Grand Teton',
    story: 'We drove through the Tetons and found a beautiful campground by a lake. During our trip we developed a love for ginger beer, so we enjoyed some great cans of Fever-Tree with some soup while watching an incredible sunset.',
    photos: [
      photo('tetons/teton-camping.jpg', 'We got a lot of amazing sunsets on our trip, but this purple-hued one was pretty memorable'),
      photo('tetons/teton-dinner.jpg', 'We suck at cooking, but camping makes even mediocre cooking taste great'),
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
      photo('montana/dogs-montana-farm.jpg', "I know there's a cat, but where?"),
      photo('montana/dogs-farm-running.jpg', "The dynamic duo"),
      photo('montana/river-farm-road.jpg', "River's enthusiasm for life always makes us smile"),
      photo('montana/dogs-playing.jpg', 'The other side of the dynamic duo, where River punches Tolkien'),
      photo('montana/montana-camping.jpg', 'When the weather turned sunny instead of cold and rainy, our spot on the ranch was pretty picturesque'),
    ],
  },
  {
    place: 'Glacier', region: 'MT', lat: 48.5285, lon: -113.9878, date: '2026-05',
    title: 'Glacier National Park',
    story: "Glacier was our Memorial Day weekend stop, and we loved it more than we thought we would. We kayaked Lake McDonald with the dogs and stayed at the Glacier KOA, where we had huckleberry-flavored everything. Such a cool place!",
    photos: [
      photo('glacier-mt/glacier.jpg', 'Probably the only family shot we got on the whole trip'),
      photo('glacier-mt/glacier-kayaking.jpg', 'Kayaking on Lake McDonald'),
    ],
  },
  {
    place: 'Golden', region: 'BC', lat: 51.2975, lon: -116.9631, date: '2026-05',
    title: 'Golden, BC',
    story: "We crossed the border into Canada and drove through the Columbia Valley, stopping in Golden for a night. We've been to a lot of mountains, but the Canadian Rockies are something else.",
    photos: [
      photo('glacier-canada/canada-glacier-view.jpg', 'Our happy place'),
      photo('glacier-canada/canada-glacier.jpg', 'At this point in our trip, we were pros at a quick one-night setup'),
    ],
  },
  {
    place: 'Banff', region: 'AB', lat: 51.1784, lon: -115.5708, date: '2026-06',
    title: 'Banff',
    story: "We were able to celebrate our 8-year anniversary in Banff, revisiting many of the spots we remembered from our honeymoon. Except this time we had our dogs, which made the experience even better. We found off-leash dog parks, met up with Uncle Gary and Aunt Becky, Alyssa ran the Banff 10K, and we enjoyed so many beautiful views. Banff will always be one of our favorite spots. If you haven't been, go.",
    photos: [
      photo('banff/banff-anniversary.jpg', 'Dinner on top of a mountain in Banff, after a full workday'),
      photo('banff/banff.jpg', "Not sure if there's a more epic dog park"),
      photo('banff/banff-2.jpg', 'River and Tolkien played fetch for about an hour, in the shadow of the towering Rockies above Canmore'),
      photo('banff/gary-becky-banff.jpg', "One of the best parts of the trip was finding out we were going to be in Banff at the same time as Brian's Aunt Becky and Uncle Gary"),
      photo('banff/banff-3.jpg', 'Taking in the views'),
      photo('banff/banff-run-becky.jpg', "Alyssa was already planning on running the 10K and mentioned it to Becky while we were visiting them in Utah. Becky decided to sign up and run with Alyssa on the spot."),
      photo('banff/banff-half-marathon.jpg', 'Alyssa, determined to finish strong'),
      photo('banff/banff-4.jpg', 'River, wondering why she has to stay in the car'),
      photo('banff/jasper.jpg', 'A glacier along the Icefields Parkway between Banff and Jasper'),
      photo('banff/lake-louise.jpg', 'Lake Louise. Several people commented on how well our dogs sat for these photos. Guess they\'re used to it!'),
    ],
  },
  {
    place: 'Brooklyn', region: 'NY', lat: 40.6782, lon: -73.9442, date: '2026-09',
    title: 'Brooklyn',
    story: "Brian took an on-site job at a startup in Brooklyn, so we booked it home, sold our house in Pittsburgh and moved to NYC. It's quite different scenery from being off grid in the woods, but it's beautiful in its own ways, and we're still finding ways to get out into nature on the weekends. Come visit us in NYC!",
    photos: [
      photo('nyc/new-york-city.jpg', 'Our new apartment in New York. A pretty dramatic downsize, but we splurged on the view.'),
      photo('nyc/nyc-mom.jpg', 'Taking Brian\'s mom out to her first Michelin-star restaurant'),
      photo('nyc/delaware-water-gap.jpg', 'We kept the truck and trailer and are figuring out the best ways to get out of the city and still get our dose of nature'),
      photo('nyc/delaware-water-gap-2.jpg', 'Trading city streets for fall colors and trails in the Delaware Water Gap'),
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
  // Each string in `paragraphs` is one paragraph.
  letter: {
    greeting: 'Dear friends and family,',
    paragraphs: [
      "We're really not exaggerating when we say that 2026 was a year we will never forget. After about a year of planning, we started the year by packing our lives into a 4Runner and an off-road trailer and learning to live and work on the road. In so many ways, the trip was a dream, a realization of months of anticipation that was often better than we expected. Spending so much time in nature, whether it was desert, mountains, or lakes, was something we both fell in love with. We also got to see so many friends and family along the way, and we are so grateful for the time we got to spend with everyone.",
      "Of course, it had its challenges. Things broke (or caught fire), the setup and teardown of camp were often onerous, and we learned to cherish running water and being able to eat a meal without getting sand in it or worrying about our cups blowing away.",
      "The first half of the year was all about living with uncertainty. On top of our nomadic lifestyle, we also knew that Alyssa's job would require her to move to Nashville, and Brian was talking with an old friend from grad school about a startup. We lived for months without knowing how the year would end, but learned to embrace the uncertainty and lean into enjoying this unique time in our lives.",
      "After lots of long conversations, we decided to take a huge leap: Brian accepted a job as Head of Software & Simulation at his friend's YC-backed space startup, and we moved to New York City. Alyssa also had to find a new job, and ended up landing another remote role at a luxury outdoor furniture company as their Lead Software Engineer. Adjusting to city life has been a challenge, but we've fallen in love with the incredible food, culture, and diversity of New York City. We kept our rig and are planning on taking more trips in the future, after a few more mods! Please, if you ever find yourselves in New York City, come visit us! We would love to see you.",
      "We really are so grateful for our lives. We're grateful for each other, for our dogs, and for our friends and family. With everything feeling like it's changing so fast, we are grateful for the time we got to slow down, disconnect, and enjoy the simple pleasure of a hot shower with unlimited water."

    ],
    signature: 'Love, Alyssa & Brian',
  },

  youtube: { name: 'Life Off Leash', url: 'https://www.youtube.com/@LifeOffLeash' },
}
