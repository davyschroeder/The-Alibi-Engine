# The Alibi Engine.

## Uploading to GitHub without getting stuck

Large uploads through a chat connector have hung before and the temporary workspace was lost. Small uploads and a normal `git push` worked. The likely cause is size, not access rights. So:

1. **Secure the work first.** Before the first write to GitHub, give Davy a ZIP of only the changed files, with their original paths, and name the base commit and the target branch.
2. **Prefer a real `git push`** from a clone, if your environment has one. It sends everything as one pack.
3. **Otherwise use the connector in small steps.** Create the branch first. Send only changed text files, at most about 5 files or 1 MB per step (a rule of thumb, not a GitHub limit). If the tools allow it, prepare all files and make one commit at the end, so the branch is never half updated.
4. **Do not send large or binary files through the connector** (roughly anything above 1 MB, and no base64 in a tool call). Here that means the voice banks in `sound/*.bin` and large images in `assets/`. Hand those over in the ZIP: Davy lets Claude push them, or uploads them on github.com (25 MB per file in the browser; GitHub refuses files above 100 MB).
5. **If a write hangs, look before you retry.** Read the newest commit on the branch, because the write may have succeeded. Retry once with fewer files. If that hangs too, stop and hand over the ZIP. Do not keep looping.
6. **Verify before you say it is done.** Read the branch back, compare the file list and sizes with your own copy, and report the commit SHA plus anything that did not get uploaded.
7. **Leave out** caches, build output, `node_modules` and nested ZIPs. Never force-push, and never overwrite newer work on `main`.

## Len Wu · 1 January 2027.

- Keep len.js before voicepack.js in the browser and the offline bundle. Only voicePack.clip for cast member 2 invokes the edit. The original 622 recordings and hashes remain valid, including cached downloads. No online speech service is needed. A manually selected device voice still takes priority.
- The edit is specific to the installed takes. Keys are takeKey values. The first entry in each run is an absolute sample at 32 kHz, followed by successive pulse spacings. Silence edits are in milliseconds. If a clip changes, remove or remeasure its marks with Praat periodic cross-correlation before shipping. Update the two pickups if their source changes. The player bypasses marks that no longer fit.
- Run node test/voices.cjs to exercise all 16 edits, the two restored fragments, previews, playback and cache recovery. The audio buffer used to animate lips is the final one heard by the player. The script does not change saves.

## Living City · 1 January 2027.

- Load city.js before the first scene. stageLayers draws the city behind machinery, characters and the foreground. All effects use the existing scene clock. Keep room changes and restores wired to resetLayers. Never store an animation timer in a save.
- Sketch masks in the 832 × 466 source view. The display canvas is 832 × 468. Rebuild assets/weather.webp with node tools/weather.cjs after editing the glazing in weather.js. The atlas now has five rows, including the exchange, kitchen, pilot house and bathing hall. The same shower and wind travel between rooms.
- The lighthouse takes twelve seconds per rotation. Keep the beams on Skybridge in separate lanes. The press and dispatch capsule fire when their story flags first change. Inspection responses use nightAction after inventory validation. Audio and the three return signals share their strike times in night.js.
- Pax uses 64% of the former scale about the welding contact at (584, 259). Align her head, arm and facial overlays together. Her dialogue and the other single-step remarks have no page count. Replay remains on keyboard, gamepad and in the conversation log.
- Run node test/city.cjs with the same Playwright and Chrome setup as test/browser.cjs. It checks all 218 hit areas for overlap and accessibility, tests 80 independent art coordinates in each of three viewports and verifies motion, rest states and dialogue chrome. Keep tests independent of the hit area definitions.
- Story IDs, saves, English recordings and the desktop profile are unchanged. Rebuild the desktop package to include this release.

## Pax Repairs · 29 December 2026.

- Room 16 has clean glass in assets/16.webp. The two near vehicles and distant commuters use the same window outline as rain. Traffic is independent of the Rain setting. Reduce motion removes the moving layers. Rebuild the weather atlas with node tools/weather.cjs after changing the window or plate.
- Keep the three shelf cells and bench cell aligned to paxCells in 832 × 466 source pixels. The shelf reflections are fixed. The power cell interaction covers the three lit bottles. test/smoke.cjs checks traffic, rain behind the glass, cell boundaries and reduced motion.
- Windows version 2.1.1 uses the existing profile and save format.

## Scene exits and the Night Market · 29 December 2026.

- Each scene has one exit in streets.js. Eight entrances appear after the same case milestones as before. Use the same coordinates for Scan, pointer and controller input, and the walk itself. M and LT/L2 take the same route. Side rooms return to their parent.
- The office door leads to a map with one address at first. The Spin Cycle glass doors lead out, and the wet footprints keep their original spoken line. Old saves retain that inspection. At the market, the arcade sits left of the exit. Align the screen highlights, pedestrian path and rain mask with assets/1.webp.
- Test all 178 inspections and 40 passages with the playthrough, browser and controller checks. The Windows build is 2.1.0 and keeps the existing profile and Steam path.

## The Night Line and Windows · 28 December 2026.

- Keep addresses 0–23 and all earlier save keys stable. Interior IDs 24–31 are appended. syncRooms adds them as evidence arrives or on resume. Street exits walk to the map from a district and back to the district from an interior. L3 uses the local entrance. Route animation is cancellable. Never use a side room as a city pin.
- night.js owns the new focus points and lines. streets.js draws the map, handles the eight entrances and runs the two puzzles. Keep the Night Line optional. Its decision adds a spoken coda to every ending. The journal tracks six findings without altering the existing five side case rewards.
- 128 new English takes bring the total to 622. The bank index and sound files are a single release. Keep all existing actor numbers. Test both outcomes and a partially wired exchange in test/playthrough.cjs, then use test/browser.cjs, test/controller.cjs, test/voices.cjs and test/smoke.cjs.
- See [Windows build and play instructions](desktop/README.md). Ship the PC installer separately from Cloudflare static files. The browser version should never expose desktop IPC or a Quit command.

## Controller support · 28 December 2026.

- Load controller.js after game.js. It reads browser gamepad snapshots, sends actions through the same buttons as pointer play and restores focus by action after a redraw. Keep controller focus and axis state out of saves. Overlay controls take priority over the world.
- The D-pad uses rendered button positions. Bumpers traverse the whole list, including partially hidden controls. Hold to repeat navigation. Confirm and back are edge-triggered. The right stick scrolls the active reading pane or moves the zoomed inventory image.
- Direct movement calls steer in art.js. Direction changes plan a new path. Stick deflection changes pace without resetting stride, and release brakes before saving the final pose. Reduce motion uses target navigation. Confirming while moving waits for the stick to return to neutral before another manual move.
- Test with `node test/controller.cjs` and the same Chrome setup as test/browser.cjs. It emulates a controller at the browser boundary and plays the portable build through all seven puzzles, interviews, inventory combinations and endings. Physical controller mapping and browser audio activation still depend on the target device.

## The English cast and sound mix · 28 December 2026.

- Keep actor indices in case.js stable. The speaker and exact subtitle select an MP3 range in recordings.js. Update tools/cues.json and rebuild the audio when dialogue changes, including choice text, case variants, testimony and endings. See [sound/README.md](sound/README.md).
- Hosted builds fetch the cast after consent. voicepack.js checks content hashes in secure contexts and caches the files by content name. An interrupted install can reuse complete banks. The portable build embeds all banks. Neither mode needs model weights. Device speech is optional.
- voices.js cancels the previous queue on skip, drives mouth motion from speech level and restores the mix after playback. Automatic advance stops at choices and the end of each exchange. Keep speech out of story state so silent play and old saves keep working.
- Run test/playthrough.cjs for coverage of spoken lines and bank integrity, test/voices.cjs for the hosted download and every MP3, and both browser and smoke tests for the portable game. Deploy the sound folder’s MP3 and BIN files with the root scripts, styles, HTML and both image folders.

## Vesper City illustrations and character animation · 27 December 2026.

- Keep the four WebP files in artwork/ alongside assets/. Credits → Artwork opens the gallery. The room preloads its own illustration. Dialogue uses a zero-based illustratedLine for Len’s first tip, the recovered memorial crane and the first vault greeting. Older saves without a line still play normally. A missing image leaves the dialogue and scene accessible.
- The stride canvas now matches the 256-pixel sprite cells. The front boot comes from the resting figure. Room lights tint the silhouette from both sides. Only exposed wet floors get moving bands in the reflection. The speech rhythm is shared by the portrait and stage character.
- Locker 09 uses a transient clock for its shutter, sleeve and parcel. The existing locker flag remains authoritative. No puzzle or save depends on elapsed animation time.
- The portable build includes both image folders. The playthrough checks illustration cues on resume, the gallery, reduced motion and shutter timing. The browser test exercises the gallery with keys and touch.

## Night Market foreground rain · 15 December 2026.

- Draw the closest streaks after restoring the street mask in the near pass. They cross the noodle stall, Vale, the lockers and the vending unit. The HUD stays above the canvas. Keep the two street masks and the pavement impact bands unchanged.
- The smoke test checks moving drops over both sides of the market separately from the sheltered areas in the distant pass. Weather and reduced motion settings control all three layers. The mix is unchanged.

## Inventory and movement · 15 December 2026.

- The bag opens a list of carried objects. I, right-click on a slot and Inspect beside the quick bar lead to the same view. The inspected item and the held item are independent. Zoom and Notes stay local to the current view. Every item in case.js needs an illustration and observation in inspection.js.
- gait.js resolves the distance into whole steps, keeping a boot on the ground through the heel and toe pivots. The last trailing foot comes to rest beside the planted one. art.js drives the character, reflection, sounds and rain ripples by the same distance. The canvas is shared and does not read pixels, so offline play still works. The baked stride sheet and generator have been retired.
- test/playthrough.cjs checks short walks, pivots, retargeting at four frame rates, all inspections and assembly through the bag. Chrome checks the 21 drawings and samples 48 poses from the walk. The input tests cover zoom, notes, unchanged selection and keyboard shortcuts. The save format is unchanged.

## Quiet clues and street rain · 15 December 2026.

- Loose items have no idle movement, halos or periodic glints. The small newsprint bird stays pinned until collected. Scan, intentional focus, lead settings and pickup animations still work. The school mobile moves together in the draught.
- Fixed fittings keep their resting pose and steady lighting. The reader runs during playback and the press turns briefly on printing. The camera, ferry, people, flames, boiling stock and moving traffic still respond to their surroundings.
- The Night Market uses a dry background, separate distant and near streaks and a splash pass on the exposed paving. Keep pavement bands in ascending Y order. The platform, pier, memorial and bridge also use these impacts. Rain visuals and reduced motion gate the weather, including foot splashes.
- The offline smoke test checks the office lamp and clue over four seconds, both depths of market rain, the dry areas and the weather preferences. No save format changes.

## Cast, props and movement · 15 December 2026.

- Eleven people now use the body, head and hand layers from assets/layers.webp. Their poses in layers.js respond to conversation. The telephone and satchel also have clean backgrounds. The camera, mechanical arm, barrier, rolling stock, ferry, lamp, hanging objects and vehicles use assets/machinery.webp.
- Keep placement and pivots in 832 × 466 source coordinates. Draw suspended objects and actors before lighting and Vale. stillScene rebuilds the same layers for photo crops, the map and endings. The Night Market has a new dry plate and no weather correction tile.
- Twelve physical clues share their removal flags with the narrative. Releasing a clue does not respawn the original item. Existing saves use the same schema.
- The smoke suite checks the stride silhouettes and sole contact, each isolated actor in motion and at rest, the assembled rooms and the market rain boundary. The movement suite checks office traversal time and item alignment.

## Weather layers · 15 December 2026.

- Strong rain strokes in 14 rooms and on the title are attenuated at render time. The source plates are unchanged. The alpha atlas also isolates the lightning in the signal tower. The original bolt reappears during the storm pulse. Render the foreground and still views from the same corrected plate.
- Keep window geometry in weather.js in 832 × 466 source coordinates. Draw the distant pass before the detective. Only exposed exteriors get a second pass in front. Rain and lightning respect both the weather toggle and Reduce motion. Sound is independent.
- The active view and the thumbnail staging area have separate reusable canvas buffers. A call to weather.separate reuses one of these, so copy its output before requesting another still. The runtime works from local files without reading pixels.
- If the artwork or masks change, regenerate assets/weather.webp using node tools/weather.cjs. The generator alone requires @napi-rs/canvas 0.1.100 and sharp 0.35.6. Inspect illuminated signs, windows and puddles at native scale with weather disabled. The Chrome smoke test checks motion, selected dry areas and the mask in the office and tower.

## Three playtest passes · 15 December 2026.

- **Animation and scene continuity.** The actor accelerates into a walk and brakes at a mark. Step timing, water rings and material sounds follow foot contact. World-space eyes and mouths are small pixel overlays anchored to eleven painted people. The video call uses the active portrait. NPC bodies remain painted. Room devices change with story flags, including Locker 09, the clinic trace and the vault. Keep device overlays behind the actor and splash effects below foreground masks.
- **The fourth visit.** Three optional interviews are available through the journal and on location. Question Kade, Kit and Rin with a relevant record. Each leads to one dated statement. The terminal puzzle follows chronological order. Statements and personal choices live in flags and the puzzle draft uses the existing drafts object. These scenes do not consume evidence, block the main investigation, or count as favors for the broadcast. The two personal outcomes add lines to the four existing endings.
- **Graphics and controls.** All 17 evidence photos are canvas crops of the room where evidence was found. The comparison panel keeps two pinned records in view above a scrollable list. The four endings have distinct backdrops, a separate scrollable passage and persistent controls. Sound can be muted during play. The stored mute preference also applies at startup.
- **Tests.** The story suite tests the new interviews in two orders, wrong records, resuming the recording and both personal choices. The Chrome test plays from the menu through the four endings with desktop input and with emulated touch in landscape. It measures screen bounds, tests key entry, checks hit targets, and captures diagnostic screenshots. No new runtime dependencies.


## Playtest and continuity pass · 14 December 2026

- **Movement and staging.** Each stage in art.js defines an arrival point and a piecewise floor line. Clamp free walking and all interaction marks to that line. Speaker marks leave face clearance. Use the same coordinates for actor feet, contact shadow, and reflections. Apply foreground silhouettes after the detective, then desk lights and near rain. The world and hotspot plane share a CSS offset to clear the inventory. Check the edges whenever you replace a background.
- **Animation.** The detective has four walking poses plus standing and device poses. Footsteps follow the gait cycle. NPCs remain part of the paintings. The dialogue canvas animates eyelids, lips and non-human lights in code. The Voss call uses portrait 7. Reduce motion stops the animation and makes movement immediate.
- **State.** Existing save keys remain valid. Optional pose and drafts fields store position, direction, current target and unsolved puzzle input. Reopen a puzzle to resume from its last input. Solving one clears its draft. The journal tracks hand-ins and omits unavailable destinations. Keep quest text consistent when players collect items before first meeting the contact.
- **Testing.** The stub-DOM test covers each scene target with simulated walk frames. The offline Chrome run adds real pointer, keyboard and emulated touch inputs. It checks click geometry, cancellation, position restore, restored puzzle inputs, the desktop campaign and four endings. CI screenshots expire after one day. Check the local README for commands.


## Initial playable version · 14 December 2026

A self-contained English point-and-click adventure. No account, analytics or external fonts. Run node portable.cjs to build an offline distribution with all audio in one file.

- **case.js** defines the 24 stages, hotspot bounds, inventory, evidence, quest state, ordered leads and dialogue. Each action goes through interact, act and refresh. Escape and dismiss should leave every required object recoverable. Keep item and evidence IDs stable across saves.
- **game.js** handles the menus, map, inventory, journal, comparison puzzle, six challenges, endings and save slots. Storage keys begin with alibi-engine.1. The chat is serializable, a puzzle in progress restarts at its entry point on reload.
- **art.js** draws a scene at 832 × 468. Location IDs map to numbered WebP files. Hotspots and the light lists use percentages. Heights and base lines tune each sprite to the room. Movement is along one foreground plane. Background characters are part of the paintings. The playable detective has six separate frames including four walking poses. Interaction is possible through both pointer targets and keyboard buttons.
- **audio.js** mixes dialogue, stereo ambience, location-specific effects and the procedural score. A user gesture starts audio.
- **test/playthrough.cjs** replays the main route in two orders, exercises item use and deduction, visits all areas, and tests the four outcomes. It uses no packages or network access.
- **ART.md** lists every raster asset and its source prompt.

## Narrative continuity · spoilers

The case begins at 00:43 and advances by act. The engineer’s legal death releases evidence. The transit and medical trails can be followed independently. The third deduction unlocks the archive. A public or anonymous print decision changes the epilogue. Accepting Voss’s bargain enables one private ending, but never forces it. The collective outcome requires an independent channel and at least three side cases. Returning after the final decision preserves the earlier story choices.

