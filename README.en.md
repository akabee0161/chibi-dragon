# Little Dragon Climbs the Sky (ちびドラゴンの そらのぼり, chibi-dragon)

A vertical shooter for ages 5 to 8: a little dragon grows by eating fruit, rescues flying friends, and climbs from the forest to the stars.

*[日本語の README](README.md)*

▶ [Play](https://ankardo.com/play/chibi-dragon/) (phone in portrait or PC; free, with no ads or sign-up; in Japanese)

<img src="https://ankardo.com/screenshots/chibi-dragon/02.png" width="280" alt="Little Dragon Climbs the Sky">

## How to play

- Press and drag to move the dragon; it breathes fire on its own
- Collect fruit to grow bigger and make the fire stronger
- Pick up eggs to gain friends who fly with you
- Big boss attacks are announced first, for example with a glowing band

## Development

Written in TypeScript with PixiJS. You need Node.js 22 (22.22.2 or later) or 24.15 or later.

```bash
npm ci
npm run dev     # development server
npm test        # tests
npm run lint    # lint
npm run build   # type check and build
```

| Path | Contents |
|---|---|
| `src/rules/` | Game rules and boss behavior |
| `src/stages/` | Tables of when and where enemies appear |
| `src/view/` | Drawing with PixiJS, and buttons |
| `src/audio/` | Music and sound effects |
| `tools/` | Drawing the art, measuring difficulty, and taking screenshots |

GitHub Actions publishes a preview when changes are merged to `develop`, and the live version when they are merged to `main`.

## Documentation (in Japanese)

- [Development guide](docs/development.md): detailed rules, and how to build and check the game
- [`docs/balance.md`](docs/balance.md): difficulty targets and results
- [`CLAUDE.md`](CLAUDE.md): the rules Claude follows

## License and credits

- PixiJS (MIT License): [`public/pixi-LICENSE.txt`](public/pixi-LICENSE.txt)
- Some instrument sounds: [`public/LICENSE-YMF825.txt`](public/LICENSE-YMF825.txt)
