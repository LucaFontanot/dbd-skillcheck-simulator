# DBD Skill Check Simulator

A free Dead by Daylight skill check trainer that runs in the browser. It copies the zone sizes, needle speed and perks of the game, and measures every press in milliseconds so you can see whether you are early or late.

**Modes:** generator, healing, Decisive Strike, glyph, wiggle and endless.
**Inputs:** keyboard, mouse, wheel, touch, Xbox and PlayStation controllers.

## Development

Requires Node.js 20.19 or later.

```bash
npm install
npm run dev      # http://localhost:3000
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

The "Old version" link in the header opens `v1/` inside `BASE_PATH`. That folder is not part of this build: deploy version 1 (branch `master`) there, built with `/v1/` as its public path, and do not delete it when you upload a new `dist/`.

## Credits

Based on [trekkspace/dbd-skillcheck-simulator](https://github.com/trekkspace/dbd-skillcheck-simulator). Game values come from the [Dead by Daylight Wiki](https://deadbydaylight.wiki.gg/wiki/Skill_Checks).

Unofficial fan project, not affiliated with Behaviour Interactive. Dead by Daylight and its assets belong to Behaviour Interactive.
