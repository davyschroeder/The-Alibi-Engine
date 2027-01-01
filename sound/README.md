# Vesper City audio.

The English cast uses generated speech. The 622 takes total about 49 minutes and 29 seconds. The Night Line adds 128 recordings using the original Supertonic 2 roles. Only the edited audio is shipped. The game sends no dialogue to a synthesis service in cast mode. The player can separately enable online device voices.

## Cast and credits.

Len Wu has a separate playback treatment in len.js. The market scene, conversation log, Night Line and cast preview use the same edited voice. Existing offline voice banks remain valid.

The treatment uses pitch-synchronous overlap-add on voiced passages of the original M5 recordings. The marked pulses follow the 32 kHz source, with subtler changes to breath and timing around the letter and the call home. Two short word edits use existing cast audio from cdd6c040696a and 504af3cd1b08 to recover missing words. The source recordings of those characters are unchanged.


| Source | Characters and voice IDs |
| --- | --- |
| [Supertonic 2 by Supertone](https://huggingface.co/Supertone/supertonic-2/tree/75e6727618a02f323c720cba9478152d4bc16ca4) | Silas Vale M2, Mira Sen F3, Len Wu M5, Dr Ada Kade F4, Inez Blue F1, Juno Vale F5, Orin Voss M3, Kit Dial M1, Pax F2, Tao Wu M4 |
| [Piper en_GB VCTK medium](https://huggingface.co/rhasspy/piper-voices/tree/6992629d6fdfcf57cbf19cae34e747a532a390f6/en/en_GB/vctk/medium) | Oren Bell p227, The Engine p374, Captain Ruth p262, Officer Rin p225, Madam Sui p277, Brother Ash p254, Finch p243, Court clerk p240 |

Supertonic 2 uses the BigScience Open RAIL-M model license. The Piper model uses [CSTR VCTK Corpus 0.92](https://datashare.ed.ac.uk/handle/10283/3443) by Junichi Yamagishi, Christophe Veaux and Kirsten MacDonald, University of Edinburgh, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). The voices were synthesized for original dialogue, then edited for pronunciation, timing, pitch and loudness. The Engine, the court and selected radio transmissions received additional processing.

OpenAI Sound generated four stereo ambiences for this project. Rain on a canopy, water against the pier and underground machinery loop with crossfades. A passing train plays as a separate event. The close interaction sounds and the score use Web Audio. Adjust Voices, Music, Sound effects and Rain & ambience independently.

## Replacing a take.

1. From the repository root, run `node tools/voicepack.cjs extract takes` into an empty folder. Each row of tools/cues.json contains a file ID, a speaker index from case.js, the exact game line and an optional true flag for the role preview.
2. Edit the corresponding MP3. Use a mono 32 kHz MP3 with an ID3 header at 64 kbps. Match the nearby recordings, around −19 LUFS with headroom. Keep the same ID when updating the text in both the game and the cue sheet. For a new line, add a unique ID and an MP3 with that filename.
3. Run `node tools/voicepack.cjs build takes new-pack` into an empty folder. Replace recordings.js and the cast-*.bin banks together. Preserve the four stereo MP3s. Keep extracted takes and staging directories outside version control.
4. Run `node test/playthrough.cjs` and `node test/voices.cjs`. When the line count changes, update the expected total in the voice test and check each new branch. Use Settings → English voices → Check download to refresh an installed pack.
