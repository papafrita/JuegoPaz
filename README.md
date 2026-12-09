# La casa de perritos de Doozie — Playtime Suite

A small, child-friendly fan-game prototype based on the show *La casa de perritos de Doozie* (Doozie's Doghouse). Choose an activity from the menu: explore the Doghouse floorplan with Puggie, make a smoothie with Cremita, or decorate a picture with Perricaja's stickers. There are no timers, losing states, accounts, subscriptions, APIs, or paid asset services.

The game is plain HTML, CSS, and JavaScript Canvas, so it needs no build step or package installation. Every image, sound, and font lives in `assets/`, so the game works without an internet connection.

## Run the game

From this folder, run:

```sh
python3 -m http.server 8000
```

Open <http://localhost:8000> in a browser. Choose a room on the map to enter it. Inside, tap furniture and Puggie walks over to play with it; tapping the floor makes him walk there. Arrow keys or WASD plus Space also work, and touch screens get large direction buttons. The Perriascensor (elevator) and the map button return to the floorplan.

## Voice and sound

Game messages are read aloud with the browser's built-in speech (Web Speech API), using **only on-device Spanish voices** so no text leaves the computer. The speaker button repeats the last message. iPad, iPhone, Mac, Windows, and most Android devices include Spanish voices; on Linux the voice is silent unless a local engine such as `speech-dispatcher` with `espeak-ng` is installed. When no voice is available, the speaker button stays hidden.

Short sound effects play on taps, stickers, blending, and celebrations.

## Character names

The game uses the Spanish (Mexico) names from the official site:

| English | Spanish |
|---|---|
| CreamPup | Cremita |
| BoxPup | Perricaja |
| DreamPup | Ensueño |
| Seaquin | Brillo de mar |
| Swaggy Waggy | Musican |
| GamePup | Pixelín |
| PixiePup | Hada Canina |
| Crouton | Crutón |

## Assets

| Folder | Contents | Source and license |
|---|---|---|
| `assets/personajes/` | Character PNGs, the full-cast homepage image | Official [Doozie's Doghouse site](https://www.lacasadeperritosdedoozie.mx/), approved by the family for this private prototype |
| `assets/galeria/` | 61 show stills (1920×1080), named by character | Same official site, character pages; not used yet — meant for puzzles, memory cards, and backgrounds |
| `assets/decoracion/` | Spanish logo, confetti | Same official site |
| `assets/fuentes/` | Show typeface used for headings | Same official site |
| `assets/objetos/` | 3D fruit, stickers, and props | [Microsoft Fluent Emoji](https://github.com/microsoft/fluentui-emoji), MIT (see `LICENCIA-FluentEmoji.txt`) |
| `assets/sonidos/` | Taps, pops, jingles (converted to MP3) | [Kenney](https://kenney.nl/) Interface Sounds and Music Jingles, CC0 (see `LICENCIA-Kenney.txt`) |

The official art is for this personal project only and is not intended for publication.

## Next milestones

New activities planned with the family, all tap-only, voiced, and without failure states:

1. Cremita's orders: she asks for a smoothie with pictured fruits.
2. Hide and seek with Puggie.
3. Memory cards with the characters.
4. Jigsaw puzzles from the show stills in `assets/galeria/`.
5. Popping bubbles with Brillo de mar.
6. Growing a flower in Hada Canina's garden.
7. Coloring or dress-up with Perricaja.
8. Bedtime with Ensueño.
9. A sticker album that rewards each finished activity with a character sticker.

Keep the experience relaxed and easy to understand: large controls, clear feedback, no time pressure, and no external accounts or purchases.
