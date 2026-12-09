# Doozie's Doghouse — Playtime Suite

A small, child-friendly fan-game prototype inspired by the show's imaginative puppy adventures. Choose an activity from the menu: explore a full Doghouse floorplan with Puggie, make a smoothie with CreamPup, or decorate a picture with BoxPup. There are no timers, losing states, accounts, subscriptions, APIs, or paid asset services.

The game is plain HTML, CSS, and JavaScript Canvas, so it needs no build step or package installation. It uses official Doozie's Doghouse character PNGs hosted on DreamWorks' public website. The map shows the room's resident character, and room visits load their matching character art on demand. Those images need an internet connection (no account or payment); if Puggie's image cannot load, he falls back to a canvas-drawn placeholder. The rooms, furniture, smoothie maker, and sticker studio use local code and system fonts.

## Run the game

From this folder, run:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000> in a browser. The full-house map shows Sweet Dream Zone, Doozie's Bedroom, Craft Zone, Bubble Zone, Yummy Zone, Boogie Zone, Game Zone in the tail, and Puppy Patch outside. Choose a room to enter it. Inside, use arrow keys or WASD, walk near furniture and press Space, or tap furniture to have Puggie walk over and interact. The Dog-A-Vator and map button return to the floorplan. On a tablet or phone use the on-screen direction buttons and Use button. In the minigames, choose fruit or stickers with large buttons and taps.

## Free tools that fit this project

- **For now: keep the current stack.** HTML Canvas plus a little HTML/CSS is enough for this small activity suite and is easy to change together with your daughter.
- **Art:** draw characters and props directly in the game, or use [Krita](https://krita.org/) for free raster drawings and [Inkscape](https://inkscape.org/) for scalable SVG artwork. A scan or photo of your daughter's drawings can make a lovely starting point.
- **Sound:** use [Audacity](https://www.audacityteam.org/) to record or trim family-made sound effects. A few simple tones can also be made directly with the browser's Web Audio API.
- **If the game grows:** [Godot](https://godotengine.org/) is a free, open-source game engine with a visual editor and export options. Moving there would mean rebuilding this small prototype, so it is not needed yet.
- **Testing:** the browser and its built-in developer tools are enough for now. An optional local browser-testing MCP is [Microsoft Playwright MCP](https://github.com/microsoft/playwright-mcp); it is free/open-source, but requires Node.js and is not needed to play or build the game.

No special OpenCode skill or MCP server is required to continue. The coding assistant can edit the files directly. If browser automation becomes useful, add Playwright MCP later; there is no reason to install a generation service for this project.

## Character artwork

The character images come from the official [Doozie's Doghouse site](https://www.lacasadeperritosdedoozie.mx/), including its [characters page](https://www.lacasadeperritosdedoozie.mx/personajes). The prototype loads the public PNGs directly from DreamWorks' image host; it does not need a paid service or duplicate image files. This personal project is not intended for publication.

## A good next milestone

1. Add more furniture interactions to each room in Explore mode.
2. Add a gentle dance activity to the Boogie Zone.
3. Add family-made sound effects and playtest the activities together.

Keep the experience relaxed and easy to understand: large controls, clear feedback, no time pressure, and no external accounts or purchases.
