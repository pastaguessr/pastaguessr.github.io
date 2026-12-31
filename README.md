# Che pasta è?

A party game about Italy's pasta shapes: one shape, four names, ten seconds. Static site, no build step, no dependencies.

```sh
npm start   # http://localhost:8000
npm test    # checks the data and the rules
```

## Layout

| Path | What it holds |
| --- | --- |
| `site/` | Everything that goes online |
| `site/data/pastas.json` | 149 shapes: score, region, aliases, English texts |
| `site/data/italy.json` | Region outlines for the map |
| `site/images/` | One picture per shape |
| `site/preview.jpg` | The picture chat apps show for a link to the site |
| `site/js/game.js` | Rules of the game, no DOM |

## Rules

- 10 questions, shared by 1 to 4 players with equal turns (9 with three, 8 with four).
- `score` (1 to 100) says how well known a shape is outside Italy. The shapes in the quiz are split into 10 levels by score.
- Every player starts at level 1. Each right answer raises the level of that player's next question; a wrong one leaves it. With more players there are fewer turns each, so the steps are bigger (up to 3).
- A right answer is worth 3 to 6 points by level, one less after ten seconds: 2 at least, 6 at most.
- Wrong names get easier to confuse with the right one as the level goes up: similar name, same family, or compared on its page (`en.confusedWith`).
- `looksLike` lists shapes that the pictures cannot tell apart. They are never offered as wrong answers to each other.

## Data

`pastas.json` was exported from the "Database delle paste italiane" sheet on 30 December 2026. It does not sync: from here on, edit the JSON. Added since: manfettini, nidi di rondine. Removed: armonie, because nothing confirmed its shape.

- Scores are estimates, not measurements.
- `aliases[].kind` is `synonym` (same shape) or `relative` (similar shape or local version). Entries with `confidence: "low"` were matched mostly by name and need checking.
- `en` is `null` for shapes that still need English texts.
- `en.confusedWith` is one shape to compare with, or a list of them.

## Pictures

All 149 shapes have a picture: 3D renders modelled from written descriptions; for cappelletti, festoni, fiorentine and nuvole we also looked at photos.

- crusetti has a picture but stays out of the quiz: it rests on one line of description.
- Long, thin shapes show their cut end in a circle at the bottom left. The sizes in the circles are not to scale.
- Check these against the real pasta first: andarinos, battolli, castellane, fainelle, gasse, lanterne, marille, quadrefiore, scarpinocc, torchio, trottole, crusetti, lumachette, sorprese.

## Publishing

Every push to `main` runs the tests and publishes `site/` (`.github/workflows/deploy.yml`).

The deploy adds `?v=<commit>` to the addresses of scripts, styles, data and pictures, so a page reload is enough to see a new version.

The site is at <https://pastaguessr.github.io>.

Set up once: Settings → Pages → Source: **GitHub Actions**.

Links have no `.html`: GitHub Pages and `npm start` both serve `/shapes` from `shapes.html`. All links are relative, so the site also works from a project address such as `https://<user>.github.io/<repository>/`. Only the link on `404.html` assumes the root.

## Credits

- Map adapted (simplified) from [@svg-maps/italy](https://www.npmjs.com/package/@svg-maps/italy), CC BY 4.0. The credit on the shape page must stay.
- Hanken Grotesk, SIL Open Font License, see `site/fonts/OFL.txt`.

## Visitor counts

[GoatCounter](https://www.goatcounter.com) counts visits, countries and pages, without cookies. The dashboard is at pastaguessr.goatcounter.com. `shape.js` counts each shape by name, with where it was opened from (catalogue, quiz or another shape) as the referrer. `play.js` also sends `game-started-N-players` and `game-finished-N-players`. Visits from localhost are not counted.
