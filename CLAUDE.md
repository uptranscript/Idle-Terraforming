# CLAUDE.md

## Project

惑星の自伝 (Autobiography of a Planet) — idle terraforming game.
Vanilla JS + Canvas 2D, pixel-art aesthetic. No bundler; `node build.js` concatenates ES modules into `game.js` for file:/// compatibility.

## Build

```bash
node build.js        # Regenerate game.js from js/ sources
```

Open `index.html` directly in a browser (file:///) to play.

## Repository

- Remote: `https://github.com/uptranscript/Idle-Terraforming.git`
- Main branch: `main`
- Feature branches: `feat/<name>`

### Push procedure

```bash
# Push current branch
git push origin <branch-name>

# Push and set upstream (first push of a new branch)
git push -u origin <branch-name>
```

### Privacy rules

- Never commit files containing personal email addresses, real names, or credentials
- Git committer identity uses the GitHub account (`uptranscript`), not personal info
- Check `git log --format="%an <%ae>"` before pushing if identity config changes
- No `.env`, credentials, or API keys in the repo

## Architecture

- `js/config.js` — all tunable constants
- `js/main.js` — game loop entry point
- `js/simulation/` — parameter system, coupling, engine, tipping points
- `js/rendering/` — canvas, cross-section view, sprites, UI overlay
- `js/systems/` — offline, prestige, branching, simplification, tutorial
- `js/persistence/` — localStorage save/load
- `css/style.css` — layout and pixel-art styling
- `build.js` — concatenation bundler (Node.js)
- `game.js` — auto-generated bundle (do not edit directly)

## Conventions

- Japanese UI text, English code/comments
- Commit messages: conventional commits (`feat:`, `fix:`, etc.)
- No abstract currency — atmosphere IS the currency
