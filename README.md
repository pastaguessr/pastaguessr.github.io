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
| `site/js/game.js` | Rules of the game, no DOM |

## Rules

- 10 questions, shared by 1 to 4 players with equal turns (9 with three, 8 with four).
- `score` (1 to 100) says how well known a shape is outside Italy. The shapes in the quiz are split into 10 levels by score.
- The first question is level 1. Each right answer raises the level by one; a wrong one leaves it.
- `looksLike` lists shapes that a picture without a scale cannot tell apart. They are never offered as wrong answers to each other.

## Data

`pastas.json` was exported from the "Database delle paste italiane" sheet on 30 December 2026. It does not sync: from here on, edit the JSON. Added since: manfettini.

- Scores are estimates, not measurements.
- `aliases[].kind` is `synonym` (same shape) or `relative` (similar shape or local version). Entries with `confidence: "low"` were matched mostly by name and need checking.
- `en` is `null` for shapes that still need English texts.

## Pictures

148 of 149 shapes have a picture: 3D renders modelled from written descriptions; for festoni, fiorentine and nuvole we also looked at photos.

- No picture yet: armonie. We found the name on a pasta pack but nothing that shows the shape, so it stays out of the quiz.
- crusetti has a picture but stays out of the quiz: it rests on one line of description.
- Check these against the real pasta first: andarinos, battolli, castellane, fainelle, gasse, lanterne, marille, quadrefiore, scarpinocc, torchio, trottole, crusetti, lumachette, sorprese.

## Publishing

Every push to `main` runs the tests and publishes `site/` (`.github/workflows/deploy.yml`).

The site is at <https://pastaguessr.github.io>.

Set up once: Settings → Pages → Source: **GitHub Actions**.

All links are relative, so the site also works from a project address such as `https://<user>.github.io/<repository>/`. Only the link on `404.html` assumes the root.

## Credits

- Map adapted (simplified) from [@svg-maps/italy](https://www.npmjs.com/package/@svg-maps/italy), CC BY 4.0. The credit on the shape page must stay.
- Hanken Grotesk, SIL Open Font License, see `site/fonts/OFL.txt`.
