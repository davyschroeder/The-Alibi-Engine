# The Alibi Engine.

[![Silas Vale, the red ring and Vesper City](artwork/vesper-city.webp)](artwork/README.md)

A pixel-art detective adventure about memories that hold up in court.

Vesper City, 2187. A dead engineer hires private investigator Silas Vale. By dawn the city will decide who locked the gates of Ward Nine. Silas has already testified once.

## Play.

[Play The Alibi Engine](https://the-alibi-engine.davyschroeder.nl/) · [Cloudflare mirror](https://the-alibi-engine.invict.workers.dev/). Saves are local to the browser and the address where you play.

For a complete offline copy, download the repository with **Code → Download ZIP**, extract it and run `node portable.cjs` once. Open **The-Alibi-Engine.html** in a modern browser. The single file includes the voices, stereo effects and artwork. Opening the folder’s **index.html** directly also works for the story, but browsers can block local audio files. Use the website, the portable build or a localhost server for the full mix.

The game is in English. Play with a controller, mouse, touchscreen or keyboard. For phones, turn the screen sideways. Turn off **Rain & lightning visuals** in Settings to keep other animations running. Reduce motion also hides the weather. Adjust **Rain & ambience** separately from effects, voices and music.

## Living City.

Watch the air traffic weave past Skybridge and follow the lighthouse beam across the water from the Pilot House. A shower can strengthen while you walk between districts. Indoors, look for rain on the far side of the glass.

Try the recorder at the Night Exchange and look in the dressing room mirror. The night operator’s three signals can be heard again by inspecting the objects where you first found them. Single remarks now leave more space for the text. Replay is still available with R, X or Square.

## The Night Line.

A reel turns up above Silas’s office. A voice asks him for thirty-two phone calls, one for each child on a train that should have been empty. Follow the cyan entrances across Vesper City, rebuild the telephone exchange and decide who should hear the calls. The Night Line tab in the casebook keeps the details you have found.

## Windows and Steam.

The [desktop edition](desktop/README.md) runs offline on 64-bit Windows 10 and 11. Add the installed **The Alibi Engine.exe** to Steam as a non-Steam game and launch it in Big Picture. Select **Use included voices** on first play. The browser and PC have separate saves.

## Controller.

Connect a standard browser gamepad by Bluetooth or USB. With the game tab active, press a button. The title screen has a controller icon. You can also open **Settings → Controller**. If the browser blocks audio, tap the audio prompt or press a key once. Switching to touch, mouse or keyboard hides controller prompts.

| Action | Xbox layout | PlayStation layout |
| --- | --- | --- |
| Walk at variable speed | Left stick | Left stick |
| Select a target, navigate menus or adjust a slider | D-pad | D-pad |
| Investigate, confirm or advance | A | Cross |
| Stop, put away, back or pause | B | Circle |
| Scan, replay a line, use or combine the inspected item | X | Square |
| Open or close inventory | Y | Triangle |
| Cycle targets or controls | LB / RB | L1 / R1 |
| Walk to the exit / open casebook, or cycle tabs or carried items | LT / RT | L2 / R2 |
| Enter a side room (cyan arrow in Scan) | Click left stick | L3 |
| Scroll text or pan an enlarged item | Right stick | Right stick |
| Pause or resume exploration | Menu | Options |
| Controller guide at the title or in a room | View | Create / Share |

Use the shoulder buttons to reach every interaction point in a room. To combine objects, choose the first item in the bag, use it, reopen the bag and inspect the second. Choose **Combine with**. With **Reduce motion** enabled, the left stick moves the selection and Silas reaches the selected target instantly.

## English voices.

Choose **Download voices** on your first new game or continue with audio enabled. The optional 24.2 MB pack contains 622 AI-generated English clips for 18 characters. No speech models run on the player’s device. Subtitles stay on. **Device voices** uses the browser’s speech service where available. Online system voices are opt-in. **Text only** keeps the soundtrack and effects.

Open **Settings → English voices** to change modes, resume an interrupted download or remove the pack without losing your save. **Settings → Voice cast** lets you preview each character. Dialogue lowers the other sounds automatically. Press **R** or the controller’s **X / Square** to hear a line again. Turn on **Auto-advance spoken lines** to listen through a conversation until a choice or the last line.

## Artwork.

[Browse the four illustrations](artwork/README.md) or open **Credits → Artwork** from the title screen. Use the arrows to switch pictures. Three scenes also appear during the investigation. The gallery shows places you may have yet to visit.

## Field manual.

- Click a person or object to walk over and investigate. Select **Scan** to see interactive areas. The gold pulse marks a lead and can be disabled in Settings.
- Look closely at the scenery for loose items. They stay still until you pick them up. The glimmer of falling rain and ripples on the street are weather effects.
- Open the bag to inspect any carried item. Select a row to see a close-up and Silas’s observation. Tap the picture to zoom and move over the detail. **Notes** shows the original field note. Looking leaves the item in your hand unchanged.
- Choose **Use item** to hold it. Inspect another to see **Combine with**, or choose two items directly on the bottom bar. Right-click a slot or select it and press **Inspect** for a shortcut.
- Click the office door, the lane beside the arcade at Night Market, or the glass doors at Spin Cycle to reach the city map. **Scan** shows a gold map icon at the exit and cyan arrows for interior passages. You begin with just the office. Discover more addresses by collecting evidence. A plus on an address marks an interior you can enter from the scene. The clock follows the story. You can revisit earlier districts.
- Open **Casebook → Deduce** to compare records. Choose a question and pin two photographs. Remove either pin to try a different pair. The journal includes your current leads, dialogue history and optional cases.
- Look under **Casebook → Interviews** for the optional investigation **The fourth visit**. Bring evidence to three witnesses, compare their statements and return to the office terminal. A personal choice changes the epilogue without locking you out of any ending.
- Use the lightbulb for the next step. Each puzzle also has a hint. You can close it, review a record, then return to the same puzzle without losing your settings.
- The pause menu has three manual save slots. **Continue** restores the autosave. Browser storage stays on that device, browser profile and origin. Moving an HTML file or clearing site data can make saves unavailable.
- The game includes five acts, 24 street addresses, eight additional interiors, five optional item quests, nine puzzles and four endings. Some outcomes depend on earlier choices. A manual save before the upper city is useful.

| Key | Action |
| --- | --- |
| M / C / I | Walk to exit, casebook or inventory |
| Arrow keys in inventory | Inspect the previous or next item |
| S / H | Scan or hint |
| Esc | Stop walking, go back, deselect or pause |
| Tab / Enter | Focus and activate controls |
| Space / 1–3 | Advance dialogue or choose a reply |
| R | Replay dialogue or ending |
| 0–9 / Backspace / Enter | Enter a code, erase a digit or confirm the code |
| 1–4 | Play notes, switch signals or choose testimony |
| F | Fullscreen |

## Development.

The game uses classic browser scripts, Canvas 2D and Web Audio. No package install is required.

- Run `node test/playthrough.cjs` to exercise the two investigation orders, saves, puzzles and endings in a stub DOM. It also walks to all 178 inspection targets and 40 passages and verifies responses and facing directions.
- Run `node test/smoke.cjs` with Google Chrome installed to verify the offline build in a real browser. Set CHROME to the executable if needed.
- Run `node test/city.cjs` with the same Chrome and Playwright setup to check the artwork targets, overlapping controls, weather and machinery.
- Run `node test/voices.cjs` with the same Chrome and Playwright setup as the browser test. It checks download consent, recovery, storage, decoding, playback and removal. See [the audio notes](sound/README.md) for credits, casting and editing a take.
- Run `node test/controller.cjs` with the same setup to play from the title through all four endings with simulated Gamepad API input. Set `GAME_SHOTS` for screenshots.
- Run `node test/browser.cjs` with Chrome and the development dependency `playwright-core@1.58.2` installed. It exercises desktop and emulated touch input through all four endings, including interviews, the evidence board, saved games, and screen geometry checks. Set `GAME_SHOTS` to an output folder to save screenshots.
- Run `node portable.cjs` to generate a single self-contained offline HTML file. Node is only needed for development.
- [HANDOFF.md](HANDOFF.md) describes the game state and the file layout. [ART.md](ART.md) contains the original artwork prompts.

