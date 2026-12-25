/** Titles, descriptions and copy of every page. Read by the app and by scripts/prerender.mjs. */

export const SITE_NAME = 'DBD Skill Check Simulator'
export const REPO = 'https://github.com/LucaFontanot/dbd-skillcheck-simulator'

export const MODES = [
  {
    id: 'generator',
    path: '/',
    nav: 'Generator',
    title: 'DBD Skill Check Simulator: free Dead by Daylight trainer',
    description: 'Practice Dead by Daylight skill checks in your browser. Generator, healing, Decisive Strike, glyph and wiggle checks with real perks, madness and timing stats. Free, no sign-up.',
    h1: 'DBD skill check simulator',
    lead: 'Practice Dead by Daylight skill checks with the same zones and speed as a live match, and see in milliseconds whether you press early or late.',
    sections: [
      {
        heading: 'Generator skill checks, as they are in the game',
        body: [
          'A generator check takes 1.1 seconds to go around the dial. The great zone covers 3% of the circle, which leaves you about 33 milliseconds. The good zone covers another 13%, or roughly 143 milliseconds.',
          'A great check adds 1% to the repair. A miss takes 10% away and locks the generator for 3 seconds. The trainer applies the same rules, so a clean run finishes sooner than a sloppy one.',
        ],
      },
      {
        heading: 'Train against the perks that make you miss',
        body: [
          'Open Perks and effects before you start. Hyperfocus speeds the needle up with every great. Unnerving Presence cuts the good zone by more than half. Huntress Lullaby shortens the warning sound until it is gone. Merciless Storm throws a chain of checks at 90% repair, and madness spins the needle backwards anywhere on the screen.',
          'You can combine them freely, so the worst match you can imagine is only a few clicks away.',
        ],
      },
      {
        heading: 'Find out why you miss',
        body: [
          'Every press is measured from the centre of the zone. After a run you see whether you tend to be early or late, by how much, and how steady you are. Your history stays on your device and shows how the great rate moves from day to day.',
        ],
      },
    ],
    faq: [
      ['How do you hit great skill checks in Dead by Daylight?', 'Press when the needle touches the start of the solid white zone, not when it is in the middle of it. Your reaction adds a delay, so aim slightly ahead. The timing chart after each run tells you how many milliseconds to adjust.'],
      ['How big is the great zone on a generator?', 'It covers 3% of the dial. The needle takes 1.1 seconds for a full turn, so the window lasts about 33 milliseconds.'],
      ['Does the simulator work on a phone or with a controller?', 'Yes. On a phone you tap anywhere on the screen. Xbox and PlayStation controllers work as soon as you press a button, and you can change every key in the settings.'],
      ['Is it free?', 'Yes. There is no account, no download and no advertising. The source code is public on GitHub.'],
    ],
  },
  {
    id: 'healing',
    path: '/healing/',
    nav: 'Healing',
    title: 'Healing skill check trainer for Dead by Daylight',
    description: 'Practice DBD healing skill checks: slower needle, 15% good zone, 3% bonus on greats. Add Coulrophobia, Hyperfocus or madness and train for free in your browser.',
    h1: 'Healing skill checks',
    lead: 'Slower needle, wider good zone, and a great check worth three times as much as on a generator.',
    sections: [
      {
        heading: 'What changes when you heal',
        body: [
          'The needle needs 1.2 seconds for a full turn instead of 1.1. The great zone is still 3% of the dial, while the good zone grows to 15%. If you come straight from generators you will press too early, which is why healing deserves its own practice.',
          'A great check adds 3% to the heal. A full heal takes 16 seconds on your own, so two or three greats are easy to feel.',
        ],
      },
      {
        heading: 'Coulrophobia',
        body: [
          'Against a killer with Coulrophobia the needle spins 50% faster and a full turn drops to 0.8 seconds. Turn it on in the loadout. After ten minutes with it, normal healing checks feel slow.',
        ],
      },
    ],
    faq: [
      ['Are healing skill checks slower than generator checks?', 'Yes. A full turn takes 1.2 seconds when healing and 1.1 seconds on a generator.'],
      ['How much does a great healing check give?', '3% extra progress. On a generator the bonus is 1%.'],
    ],
  },
  {
    id: 'ds',
    path: '/ds/',
    nav: 'Decisive Strike',
    title: 'Decisive Strike skill check practice (DBD)',
    description: 'Practice the Decisive Strike skill check until it is automatic. One 7% zone, no good zone, one try. Free Dead by Daylight trainer with timing feedback.',
    h1: 'Decisive Strike practice',
    lead: 'One zone, one press, no second chance. Repeat the check that gets you off the killer’s shoulder until you stop thinking about it.',
    sections: [
      {
        heading: 'How the Decisive Strike check works',
        body: [
          'There is no good zone. You either hit the great zone, which covers 7% of the dial, or you stay on the shoulder. The needle takes 1.1 seconds for a full turn, so the window lasts about 77 milliseconds.',
          'The zone never appears before 8 o’clock. You always have at least 0.7 seconds to find it before the needle arrives.',
        ],
      },
      {
        heading: 'How to practice it',
        body: [
          'In a match this check comes when you are tense and not expecting it. Turn on madness to break the rhythm, or shorten the pause between checks in the modifiers.',
        ],
      },
    ],
    faq: [
      ['How big is the Decisive Strike zone?', '7% of the dial, about 77 milliseconds at normal speed. It is more than twice as wide as the great zone on a generator.'],
      ['Where does the zone appear?', 'Always in the last third of the dial, from 8 o’clock on.'],
    ],
  },
  {
    id: 'glyph',
    path: '/gliph/',
    nav: 'Glyph',
    title: 'Glyph skill check trainer for Dead by Daylight',
    description: 'Train DBD glyph skill checks: continuous checks where the needle never stops and one miss ends the attempt. Free simulator with madness and adjustable zones.',
    h1: 'Glyph skill checks',
    lead: 'The needle never stops. Hit zone after zone until the bar is full. One miss and you start over.',
    sections: [
      {
        heading: 'Why glyph checks feel different',
        body: [
          'There is no pause and no warning between checks. As soon as you hit one zone the next appears ahead of the needle, so you have to read it while you are still finishing the last press.',
          'Look at the zone, not at the needle. You already know how fast the needle is. What you need is where it has to be.',
        ],
      },
      {
        heading: 'Make it harder',
        body: ['The modifiers page lets you shrink the zone and lengthen the attempt. Madness adds changes of direction and moves the dial around the screen.'],
      },
    ],
    faq: [
      ['What happens if you miss a glyph check?', 'The attempt fails and starts again from the beginning, both in the trial and here.'],
      ['Is there a great zone on glyph checks?', 'No. There is a single zone, and anywhere inside it counts.'],
    ],
  },
  {
    id: 'wiggle',
    path: '/wiggle/',
    nav: 'Wiggle',
    title: 'Wiggle skill check practice for Dead by Daylight',
    description: 'Practice DBD wiggle skill checks. The needle swings between two zones and changes direction on every hit. Build a rhythm and escape the killer’s grasp.',
    h1: 'Wiggle skill checks',
    lead: 'The needle swings between 3 and 9 o’clock and turns around on every hit. Find the rhythm and keep it for 16 seconds.',
    sections: [
      {
        heading: 'It is a rhythm, not a reaction',
        body: [
          'The two zones never move. Once you know the beat you can press almost without looking. Each great in a row makes the great zone a little narrower, so the end of a good streak is also the hardest part.',
          'After a miss, do not rush the next press. Wait for the needle to reach the other side and pick the beat up from there.',
        ],
      },
    ],
    faq: [
      ['Do wiggle skill checks have a great zone?', 'Yes, in the middle of each side zone. Landing it repeatedly narrows the zone by half a degree at a time.'],
      ['How long does a wiggle last?', '16 seconds by default here. You can change it on the modifiers page.'],
    ],
  },
  {
    id: 'endless',
    path: '/endless/',
    nav: 'Endless',
    title: 'Endless skill check challenge: one miss ends the run (DBD)',
    description: 'How many Dead by Daylight skill checks can you hit in a row? The needle keeps getting faster, hard checks and madness join in, and one miss ends it.',
    h1: 'Endless challenge',
    lead: 'One miss ends the run. The needle speeds up with every check, and it does not stay simple for long.',
    sections: [
      {
        heading: 'What to expect',
        body: [
          'You start with normal generator checks. From check 10 some have no good zone. From check 20 the good zone shrinks. From check 30 madness joins in and the needle may run backwards.',
          'A great is worth 300 points and a good 50, the same as the bloodpoints in the game. Every five greats in a row raise the multiplier, up to 8x. A single good check resets it.',
        ],
      },
    ],
    faq: [
      ['How is the score calculated?', '300 points for a great and 50 for a good, multiplied by your streak bonus. The bonus grows by one for every five greats in a row.'],
      ['Is there an online leaderboard?', 'No. Your best run is saved on your device. Use Share result to challenge a friend.'],
    ],
  },
]

export const PAGES = [
  {
    path: '/guide/',
    nav: 'Guide',
    title: 'Skill check guide: zone sizes, timing and perks in DBD',
    description: 'Every Dead by Daylight skill check with its zone size, needle speed and penalty, the perks that change them, and a practice plan to hit more greats.',
  },
  {
    path: '/stats/',
    nav: 'Stats',
    title: 'Your skill check stats',
    description: 'Your timing, great rate and practice history.',
    private: true,
  },
  {
    path: '/modifiers/',
    nav: 'Modifiers',
    title: 'Skill check modifiers',
    description: 'Change speed, zone sizes and durations of every training mode.',
    private: true,
  },
  {
    path: '/settings/',
    nav: 'Settings',
    title: 'Settings',
    description: 'Keys, controller, sound and display settings.',
    private: true,
  },
  {
    path: '/privacy/',
    nav: 'Privacy',
    title: 'Privacy and terms',
    description: 'What the DBD Skill Check Simulator stores and what it does not. No account, no tracking, no advertising.',
  },
]

export const NOT_FOUND = {
  path: '/404',
  title: 'Page not found',
  description: 'This page does not exist.',
  private: true,
}

export function modeById (id) {
  return MODES.find(mode => mode.id === id)
}

export function pageFor (path) {
  const normal = path.endsWith('/') ? path : `${path}/`
  return [...MODES, ...PAGES].find(page => page.path === normal) ?? NOT_FOUND
}

export function documentTitle (page) {
  return page.path === '/' ? page.title : `${page.title} | ${SITE_NAME}`
}
