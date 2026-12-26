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
    lead: 'Practice Dead by Daylight skill checks with the same zones and speed as a live match, and see whether you press early or late.',
    sections: [
      {
        heading: 'Generator skill checks, as they are in the game',
        body: ['Same zones, same speed and same penalties as a real repair. Greats finish the generator sooner, misses set you back.'],
      },
      {
        heading: 'Train with perks and madness',
        body: ['Add Hyperfocus, Unnerving Presence, Huntress Lullaby, Merciless Storm, madness and more before you start, in any combination you like.'],
      },
      {
        heading: 'See why you miss',
        body: ['After each run you see whether you press early or late, and your stats show how you improve over time. Everything stays on your device.'],
      },
    ],
    faq: [
      ['How do I hit more great skill checks?', 'Press as the needle reaches the great zone, not once it is inside. The timing chart after each run shows whether to press sooner or later.'],
      ['Does it work on a phone or with a controller?', 'Yes. Tap anywhere on a phone, or press a button on an Xbox or PlayStation controller. You can change every key in the settings.'],
      ['Is it free?', 'Yes. No account, no download and no advertising. The source code is on GitHub.'],
    ],
  },
  {
    id: 'healing',
    path: '/healing/',
    nav: 'Healing',
    title: 'Healing skill check trainer for Dead by Daylight',
    description: 'Practice DBD healing skill checks: a slower needle, a wider good zone and a bigger bonus on greats. Add Coulrophobia, Hyperfocus or madness and train for free in your browser.',
    h1: 'Healing skill checks',
    lead: 'Slower needle, wider good zone, and a great check worth more than on a generator.',
    sections: [
      {
        heading: 'What changes from generators',
        body: ['The needle is a little slower, the good zone is wider and greats are worth more. If you come straight from generators, you will tend to press too early.'],
      },
      {
        heading: 'Practice against Coulrophobia',
        body: ['Turn it on in the perks to make the needle much faster, as it is against a killer who brings it.'],
      },
    ],
    faq: [
      ['Are healing skill checks slower than generator checks?', 'Yes, slightly, and the good zone is wider too.'],
    ],
  },
  {
    id: 'ds',
    path: '/ds/',
    nav: 'Decisive Strike',
    title: 'Decisive Strike skill check practice (DBD)',
    description: 'Practice the Decisive Strike skill check until it is automatic. One zone, no good zone, one try. Free Dead by Daylight trainer with timing feedback.',
    h1: 'Decisive Strike practice',
    lead: 'One zone, one press, no second chance. Repeat the check that gets you off the killer’s shoulder until you stop thinking about it.',
    sections: [
      {
        heading: 'One chance to get free',
        body: ['There is no good zone: you hit it or you stay on the shoulder. Here the check repeats, so you can practice it as often as you want.'],
      },
      {
        heading: 'Make it feel like a match',
        body: ['Turn on madness to break the rhythm, or change the pause between checks in the modifiers.'],
      },
    ],
    faq: [
      ['Is the Decisive Strike zone bigger than a generator great?', 'Yes, but there is no good zone around it to save you.'],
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
        heading: 'One check after another',
        body: ['There is no pause and no warning sound. As soon as you hit a zone the next one appears, so keep your eyes on the zone, not on the needle.'],
      },
      {
        heading: 'Make it harder',
        body: ['Shrink the zone or lengthen the attempt in the modifiers, or add madness.'],
      },
    ],
    faq: [
      ['What happens if you miss a glyph check?', 'The attempt starts again from the beginning, as it does in the game.'],
    ],
  },
  {
    id: 'wiggle',
    path: '/wiggle/',
    nav: 'Wiggle',
    title: 'Wiggle skill check practice for Dead by Daylight',
    description: 'Practice DBD wiggle skill checks. The needle swings between two zones and changes direction on every hit. Build a rhythm and escape the killer’s grasp.',
    h1: 'Wiggle skill checks',
    lead: 'The needle swings from side to side and turns around on every hit. Find the rhythm and keep it until you break free.',
    sections: [
      {
        heading: 'Keep the rhythm',
        body: ['The two zones never move, so it is all about the beat. Each great in a row makes the great zone a little narrower. After a miss, wait for the needle to reach the other side and start again from there.'],
      },
    ],
    faq: [
      ['Can I make the wiggle longer or shorter?', 'Yes, on the modifiers page.'],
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
        heading: 'It gets worse as you go',
        body: ['It starts with normal generator checks. Then come checks without a good zone, smaller zones and finally madness.'],
      },
      {
        heading: 'Score',
        body: ['Greats are worth far more than goods, and greats in a row raise your multiplier. A single good check resets it.'],
      },
    ],
    faq: [
      ['Is there an online leaderboard?', 'No. Your best run is saved on your device. Use Share result to challenge a friend.'],
    ],
  },
]

export const PAGES = [
  {
    path: '/guide/',
    nav: 'Guide',
    title: 'Skill check guide: every check, perks and tips for DBD',
    description: 'Every Dead by Daylight skill check compared, the perks that change them, and simple tips to hit more greats.',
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
