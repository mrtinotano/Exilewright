# Working on Exilewright (for AI coding assistants)

A Path of Exile 2 build planner for Windows and macOS: plain JavaScript modules in the browser (no framework, no bundler, no
npm for the app) served by one Python file, `serve.py`, from `app/`. Read `README.md` first for what each part does.

## Run it
- `python serve.py` serves the app at http://127.0.0.1:8765 (open it in a browser). No build step: edit a `.js`
  file in `app/` and reload the page.
- `python serve.py app` opens it in its own window (needs `pip install pywebview`).
- Checks: several modules have `console.assert` self-checks that run when the page loads, so open the browser console
  after a change and look for `Assertion failed`. `node tools/selfcheck.mjs` runs them without a browser (CI runs it on
  every push) and finds a module that does not load; `node --check` says nothing of an ES module's errors.
- `import serve` starts the server (it has no main guard): its own `checks()` run at every start.

## Where things are
| File (in `app/` unless named) | What it does |
|---|---|
| `index.html`, `app.js` | page, tabs, passive tree drawing, build storage |
| `data.js` | loads the game's data files |
| `calc.js`, `stats.js` | character sheet and skill damage; the stats' text as the game words it |
| `impact.js` | what a change does to the panel's numbers |
| `charpanel.js` | character panel and skill tooltip |
| `items.js` | item bases, modifiers, parsing an item copied in the game (Ctrl+C) |
| `skills.js`, `skilldata.js` | skills tab, gem and support data |
| `optimize.js`, `optview.js`, `trade.js` | optimizer, Build creator and gear search on the official trade site |
| `chat.js` | AI chat (`aiAct` in `app.js` does what the model asks) |
| `loot.js`, `settings.js` | equipment comparison and price check over the game, settings |
| `filter.js` | loot filter creator |
| `scene.js`, `scenefx.js`, `skillfx.js`, `enemies.js`, `models/wolf.glb` | 3D simulator, and the test map the Build creator plays its builds on (`trial` in `scene.js`) |
| `humanoid.js`, `models/mannequin.glb`, `models/moves.json` | the simulator's player figure: the mannequin with its run, roll and fall (Quaternius' Universal Animation Library, CC0), its blows, shots, throws and casts (moves of KayKit's Adventurers, CC0, as turns of the figure's joints), and the app's own poses for the rest; `models/skeleton.glb`, the skeleton minions' body on the same rig |
| `share.js` | Path of Building 2 codes and links |
| `i18n.js`, `i18n/*.json` | UI translations |
| `three/` | three.js r160 (MIT) as the simulator uses it: the minified module and the addons it imports, as published on npm but for its uuids, which keep their own `Math.random` (a comment at its top; scene.js checks it) |
| `serve.py` (root) | local server, trade site proxy, clipboard, overlay window, the app window |
| `poe2_data/available/` (root) | the game data the app reads (generated, in the repo) |
| `poe2_data/_tool/` (root) | the scripts that generate it from the installed game (see `poe2_data/README.md`) |
| `packaging/` (root) | `build_app.py` and `installer.iss`: the exe, the portable zip and the installer |
| `tools/` (root) | `selfcheck.mjs`: the self-checks without a browser; `moves.py`: makes `models/moves.json` from KayKit's files; `beasts.py`, `skeleton.py`: the simulator's own Blender models; `site_pages.py`: the website's page in each language |
| `site/` (root) | the website on GitHub Pages (`.github/workflows/pages.yml` publishes it on every push that changes it): one page, its text in `site/i18n/*.json`, its clips in `site/media/` (also shown in the README) |
| `readme/` (root) | the README in the other ten languages |

## Rules
- **Numbers come from the game.** Every value (stats, formulas, ranges, colours, sizes) comes from the game's own
  tables in `poe2_data/` or from Path of Building 2's data. Never make one up; if a table does not say it, write a
  `note:` comment saying where the value came from.
- **Eleven languages.** Every new piece of UI text is written in English in the code and added, translated, to all ten
  files in `app/i18n/` (pt, es, fr, de, ru, ja, ko, th, zh, tr), using the game's own terms in each language. Game names
  (items, gems, passives) come translated from the data (`name_<lang>`), never from `i18n/`.
  The README and the website are in the same eleven languages: a change to `README.md` goes into every
  `readme/README.<lang>.md`, and new website text into every `site/i18n/<lang>.json`.
- **Generated files are not edited by hand.** Change the script in `poe2_data/_tool/` and regenerate.
- **One key press, one action.** The app never reads the game's memory or screen and never sends input on its own,
  following GGG's rules for third-party tools.
- **Security is not traded for convenience** (see Security below).
- Keep it small: plain JavaScript and the standard library, no new dependencies.
- Code, comments and commit messages are in English.

## Security
The app runs on people's own computers, next to their game and their files. No change may weaken any of this; if a
task seems to need it, stop and ask the maintainer first.
- **Local only.** The server listens on `127.0.0.1`, never on another interface.
- **Only its own page is answered.** `do_GET` and `do_POST` begin with `Handler.mine()` (Host, Origin and
  Sec-Fetch-Site). A new endpoint goes behind it. No CORS headers.
- **No code in the markup.** The page goes with a Content-Security-Policy (`policy` in `serve.py`): only the server's
  own scripts and the inline ones of `index.html` (by their hash) run. Never `'unsafe-inline'` or `'unsafe-eval'` for
  scripts, never another host. So `onclick=""`, `onerror=""` and the like do not run: use listeners (a picture that may
  be missing gets `data-may-miss`), and nothing is loaded from a CDN.
- **What comes from outside is data, never code**: an imported build or code, the trade site's and poe2scout's
  answers, the clipboard. It goes through `clean()` (`app.js`) and `esc()` before it is markup; no `eval`, no
  `new Function`. A build the page cannot show is not kept (`addBuild`).
- **Files the server writes** have a fixed folder and extension and a checked name. No endpoint reads, writes or runs a
  path the page gives.
- **What goes out** goes to the fixed hosts in `serve.py` only, never to an address the page gives whole, and never
  with an account's cookie, session, password or token.
- **The AI chat** (approved by the maintainer on 2026-12-12) is the one place a key is kept: the player's own API key,
  in the profile's `ai.json` (owner-only), sent to its provider only (the fixed `AI` table in `serve.py`) and never
  given back to the page. Local models only on `127.0.0.1`. A subscription is used only through the provider's own
  program, which the player installs and signs in to (the app never sees that sign-in): Claude Code with `--tools ""`
  and `--safe-mode`, Codex in its read-only sandbox in an empty folder, the API key variables removed from their
  environment. The build goes to the model as the planner describes it (no text of the build's own), and the answer is
  text, escaped. What the model changes in the build is data: a JSON list of actions in `<actions>` that `aiAct` in
  `app.js` takes one by one as a player's click would be (names matched against the game's data, item text through
  `parseItem`), never code. `/ai/stop` (behind `mine()`, a checked run name) ends an answer: it kills the program's
  process tree or drops the provider's connection.
  The chats are kept in the page's own storage (`poe2chats`, the 50 latest), read back as data and shown escaped. Never a sign-in to a provider's website, its cookies or session, or a URL from the page.
- **The updater** takes only `Exilewright-setup.exe` (Windows) or `Exilewright.dmg` (macOS) from this repository's
  releases, over HTTPS, when the user asks.
- **The app's window** exposes nothing of Python to the page (no `js_api`).
- **The build's packages** stay at the versions of `packaging/requirements.txt` (`packaging/requirements-mac.txt` on
  macOS); raise them on purpose.
- **No secrets** (tokens, keys, e-mail addresses) in a commit.

`checks()` in `serve.py` runs at every start and stops the server when the policy or `mine()` is weakened; `clean` and
`onSet` have `console.assert` checks of their own. When one fails, fix the change, never the check.
