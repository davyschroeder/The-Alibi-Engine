# The Alibi Engine

A pixel-art detective adventure about memories that hold up in court.

Vesper City, 2187. A dead engineer hires private investigator Silas Vale. By dawn the city will decide who locked the gates of Ward Nine. Silas has already testified once.

## Play

Download the repository with **Code → Download ZIP**, extract it, then open **index.html** in a modern browser. No installation, build, server or network connection is required. Keep the scripts and assets beside the HTML file.

The game is in English. A mouse, touchscreen or keyboard works. For phones, turn the screen sideways. Audio starts after the first interaction.

![The investigator and the red ring](assets/rain.webp)

## Field manual

- Click a person or object to walk over and investigate. Select **Scan** to see interactive areas. The gold pulse marks a lead and can be disabled in Settings.
- Select an inventory item and then its target, or select two items to combine them. The bag icon opens item descriptions.
- Open **Map** to travel. New destinations appear as you collect evidence. The clock follows the story. You can revisit earlier districts.
- Open **Casebook → Deduce** to compare records. Choose a question, select two pieces of evidence, then link them. The journal includes your current leads, dialogue history and optional cases.
- Use the lightbulb for the next step. Each puzzle also has a hint.
- The pause menu has three manual save slots. **Continue** restores the autosave. Browser storage stays on that device, browser profile and origin. Moving an HTML file or clearing site data can make saves unavailable.
- The game includes five acts, 24 illustrated locations, five optional item quests and four endings. Some outcomes depend on earlier choices. A manual save before the upper city is useful.

| Key | Action |
| --- | --- |
| M / C / I | Map, casebook or inventory |
| S / H | Scan or hint |
| Esc | Back, deselect or pause |
| Tab / Enter | Focus and activate controls |
| Space / 1–3 | Advance dialogue or choose a reply |
| F | Fullscreen |

## Development

The game uses classic browser scripts, Canvas 2D and Web Audio. No package install is required.

- Run `node test/playthrough.cjs` to exercise the two investigation orders, saves, puzzles and endings in a stub DOM.
- Run `node test/smoke.cjs` with Google Chrome installed to verify the offline build in a real browser. Set CHROME to the executable if needed.
- Run `node portable.cjs` to generate a single self-contained offline HTML file. Node is only needed for development.
- [HANDOFF.md](HANDOFF.md) describes the game state and the file layout. [ART.md](ART.md) contains the original artwork prompts.

