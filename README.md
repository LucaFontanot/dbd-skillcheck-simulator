!! This project started from the now unmaintained official https://github.com/trekkspace/dbd-skillcheck-simulator and is updated to follow the current game. Version 2 is a complete rewrite.

# Dead by Daylight Skillcheck Simulator

Dead by Daylight Skillcheck Simulator - Train your skills.
Practice every skill check of the game with the perks and effects that change it, and see in milliseconds whether you press early or late.

## Website

Visit https://dbd.lucaservers.com to play.

The previous version stays available at https://dbd.lucaservers.com/v1/ and its code is in the [`v1`](https://github.com/LucaFontanot/dbd-skillcheck-simulator/tree/v1) branch.

## Modes

- **Generator**: the standard repair check, with a 3% great zone.
- **Healing**: slower needle, wider good zone, bigger bonus on greats.
- **Decisive Strike**: one zone, one press.
- **Glyph**: the needle never stops, and one miss starts you over.
- **Wiggle**: the needle swings between two zones and turns around on every hit.
- **Endless**: faster and harder with every check, until the first miss.

You can play with keyboard, mouse, wheel, touch, or an Xbox or PlayStation controller. Keys and buttons can be changed in **Settings**.

## Perks

Open **Perks and effects** before you start and combine them freely. Tokens can be picked from the buttons or typed in, within the limits below.

#### Killer perks:

- Hex: Huntress Lullaby (0 to 5 tokens)
  - Each token cuts the time between the warning sound and the skill check by 14%.
  - 5 tokens: no warning at all.
- Unnerving Presence (tier 1 to 3)
  - The good zone shrinks by 40/50/60%, and checks come 10% more often.
- Merciless Storm
  - At 90% repair the generator throws one check after another without a break.
- Oppression
  - Every check is the hard one you get when the killer kicks a linked generator.
- Coulrophobia
  - The needle spins 50% faster on healing checks.
- Hex: Ruin, old version (tier 1 to 3)
  - Good checks take back 3/4/5% of the repair, and great checks give no bonus.

#### Survivor perks:

- Hyperfocus (start with 0 to 60 tokens)
  - Each great check adds a token, up to 6. You can start above that limit.
  - Every token makes the needle 4% faster, checks 4% more frequent and the great bonus 30% bigger.
- Stake Out (1 to 4 tokens)
  - Each token turns the next check into a hard one with only a great zone, worth 4% extra progress.
- This Is Not Happening (tier 1 to 3)
  - The good zone grows by 150/175/200%.
- Fast Track (1 to 27 tokens)
  - Your next great check spends every token and takes 5 charges off the generator for each one.
- Deadline
  - Checks appear in random places and 10% more often. A miss costs half as much.

#### Effects:

- Madness
  - Checks are often off-centre or shaking, and one in four spins backwards.
- Corrective Action
  - You start with 3 tokens. A miss spends one and counts as a good check.

## Stats and modifiers

- **Stats** shows how early or late you press, your great rate by day, the results of each mode and which perks throw you off. The history stays in your browser, and you can export and import it.
- **Modifiers** changes speed, zone sizes, repair time and the pause between checks.

## Local installation

DBD Skillcheck Simulator requires [Node.js](https://nodejs.org/) 20.19 or later.
Install the dependencies and start the server.

```sh
git clone https://github.com/LucaFontanot/dbd-skillcheck-simulator
cd dbd-skillcheck-simulator
npm install
npm run dev
```

Go to **localhost:3000** to play.

Other commands:

```sh
npm test         # game rules and statistics
npm run lint
npm run build    # writes dist/
npm run preview  # serves dist/
```

## Deployment

`npm run build` writes one HTML file per page, plus `sitemap.xml` and `robots.txt`. Set the public address before building, because canonical links and the sitemap contain it:

| Variable | Default | Meaning |
|---|---|---|
| `SITE_URL` | `https://dbd.lucaservers.com` | Origin of the site, without a path |
| `BASE_PATH` | `/` | Folder the site is served from, with a slash at both ends |

Any static host works. With nginx:

```nginx
location / {
  try_files $uri $uri/ =404;
}
error_page 404 /404.html;
location /assets/ {
  add_header Cache-Control "public, max-age=604800";
}
```

Do not send every address to `index.html`: each page has its own file, and unknown addresses should answer 404.

The **Old version** link in the header opens `v1/` inside `BASE_PATH`. That folder is not part of this build: build the `v1` branch with `/v1/` as its `publicPath`, upload it there, and do not delete it when you upload a new `dist/`.

## Changelog

### 2.0.0

- Rewritten with Vue 3 and Vite, with a new look, new animations and a mobile layout
- New modes: Healing and Endless
- New perk: Merciless Storm
- New effect: Corrective Action
- Zone sizes, speeds and perks updated to the current game
- Added stats with the timing of every press
- Added modifiers, custom keys, touch and mouse wheel
- One page for each mode, with a sitemap

The changes of the previous versions are in the [`v1`](https://github.com/LucaFontanot/dbd-skillcheck-simulator/blob/v1/README.md#changelog) branch.

## Contribute

Want to contribute? Great!
This project uses JavaScript and Vue. Feel free to open an issue or a pull request if you found bugs or have other ideas. The game rules are in `src/plugins/game/engine.js`, and `npm test` checks them.

## Credits

Based on [trekkspace/dbd-skillcheck-simulator](https://github.com/trekkspace/dbd-skillcheck-simulator). Game values come from the [Dead by Daylight Wiki](https://deadbydaylight.wiki.gg/wiki/Skill_Checks).

Unofficial fan project, not affiliated with Behaviour Interactive. Dead by Daylight and its assets belong to Behaviour Interactive.

License
----

MIT
