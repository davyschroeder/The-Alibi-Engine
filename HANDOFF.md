# The Alibi Engine

## Initial playable version · 14 December 2026

A self-contained English point-and-click adventure. No server, analytics, external fonts or runtime downloads. Open index.html directly. Run node portable.cjs to build an offline distribution in one file.

- **case.js** defines the 24 stages, hotspot bounds, inventory, evidence, quest state, ordered leads and dialogue. Each action goes through interact, act and refresh. Escape and dismiss should leave every required object recoverable. Keep item and evidence IDs stable across saves.
- **game.js** handles the menus, map, inventory, journal, comparison puzzle, six challenges, endings and save slots. Storage keys begin with alibi-engine.1. The chat is serializable, a puzzle in progress restarts at its entry point on reload.
- **art.js** draws a scene at 832 × 468. Location IDs map to numbered WebP files. Hotspots and the light lists use percentages. Heights and base lines tune each sprite to the room. Movement is along one foreground plane. Background characters are part of the paintings. The playable detective has six separate frames including four walking poses. Interaction is possible through both pointer targets and keyboard buttons.
- **audio.js** uses oscillators, filters, noise and a delay line. A user gesture starts audio. There is no recorded dialogue.
- **test/playthrough.cjs** replays the main route in two orders, exercises item use and deduction, visits all areas, and tests the four outcomes. It uses no packages or network access.
- **ART.md** lists every raster asset and its source prompt.

## Narrative continuity · spoilers

The case begins at 00:43 and advances by act. The engineer’s legal death releases evidence. The transit and medical trails can be followed independently. The third deduction unlocks the archive. A public or anonymous print decision changes the epilogue. Accepting Voss’s bargain enables one private ending, but never forces it. The collective outcome requires an independent channel and at least three side cases. Returning after the final decision preserves the earlier story choices.

