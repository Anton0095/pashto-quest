# Saykanda · Update 38 · Courtyard geometry

[Game commit af07ff1](https://github.com/Anton0095/pashto-quest/commit/af07ff1a500d3502a7f55de2a87aec60507e9d6a) · [Previous build](UPDATE-37.md) · [Play guide](../../village/PLAY.txt) · [Test log and ZIP checksum](evidence/update-38/tests.log)

![Courtyard residents](evidence/update-38/yard38.png)

**Milestone 7 remains in progress.** This update targets the rising geometry count observed during seasonal travel. It preserves controls, lessons and the Update 37 save format. Work stays on dev/saykanda-3d with no PR or merge.

## Findings

The baseline trace registered 49 geometries by the first loop and 74 by the last. Of the 25 later registrations, 24 belonged to courtyard residents and one to an exterior landscape tile. The character models include standing, walking and seated parts as well as school and market props. Three registers each geometry with the renderer on first use. Objects can therefore exist in the scene for several days before they first count toward renderer memory.

In batches.ts and court.ts, six residents now share matching local geometry across 117 meshes. There are 59 distinct geometries in that group after setup. The comparison checks index and vertex data, including color and normals. Each mesh keeps its own transform and visibility. The temporary lookup table is scoped to scene construction. The player and wardrobe previews have separate disposal lifetimes and stay outside the pool.

## Repeated travel

Both runs used the same Stage 14 fixture, 24 trips across two full seasonal cycles, a first-person camera, 380 × 280 viewport, sun shadows off and fixed simulation steps. Each trip entered school, waited for noon, rode to the west stall, opened the map, changed the cap, waited for the afternoon and browsed the dictionary. The tests checked the education record and reload. These are diagnostic runs. They overlapped in wall time and do not measure frame-rate changes.

| Route sample | Baseline | Update 38 |
|---|---:|---:|
| Registered geometries after 12 trips | 72 | 54 |
| Registered geometries after 24 trips | 74 | 56 |
| Resident geometries registered by trip 24 | 33 | 15 |
| Total live attribute and index bytes at trip 24 | 3,016,524 | 2,866,992 |
| Final JS heap after collection | 18.04 MiB | 17.85 MiB |

After loop 2, the optimized run added just two registrations. A resident mesh first appeared on loop 17 and a landscape tile on loop 21. The resident inventory check passed throughout. Both runs registered and disposed of all 792 temporary portrait geometries. Both finished with three textures and 47 event listeners. This explains the observed increase as first use on this route. It does not rule out leaks elsewhere.

The trace counts geometry registrations and disposals inside Three's WebGL renderer. At each sample the live count must match renderer.info.memory.geometries. The optimized build also checks that every resident geometry submitted was already present at scene setup. The trace holds only IDs, labels and numbers. Total attribute bytes include indices, positions, normals and other attached arrays. They do not measure total GPU memory, textures or driver overhead.

## Packaged builds

cast_check.py compared PNGs from the two ordinary archives at the same simulated time and camera angle with shadows on. All three pairs were byte-identical. The instrumented renderer was absent from both packages.

| View | Update 37 geometries | Update 38 geometries | Draw calls in each | Triangles in each |
|---|---:|---:|---:|---:|
| [Morning reading](evidence/update-38/reading38.png) | 86 | 86 | 38 | 20,346 |
| [Courtyard](evidence/update-38/yard38.png) | 108 | 82 | 53 | 19,674 |
| [Art club](evidence/update-38/painting38.png) | 101 | 92 | 41 | 20,414 |

The wardrobe control held at 68 geometries and six textures over 12 outfit changes. Offline launch, dictionary and camera checks passed. The next QA pass should measure the cost of rebuilding previews during rapid outfit edits and check for resource loss during graphics context resets.

The benefit depends on which poses the camera sees. Sharing buffers preserves the number of independently animated parts. Three matching frames cannot establish motion quality throughout the game.

## Reproduction

Use [setup](HANDOFF.md) in village with Node 24, Python Playwright, Chromium and the local launchers. Set ZIP37 and ZIP38 to the two archive paths. The diagnostic build uses source instrumentation for the pinned Three version. Its HTML goes to /tmp and must be run with the test harness. The ordinary build command continues to produce Saykanda.html.

    npm run build
    node course.test.mjs weekly
    node batches.test.mjs
    node build.mjs --trace
    python transitions.py /tmp/Saykanda-trace.html 24 --repeat --trace
    python cast_check.py "$ZIP37" "$ZIP38"
    python wardrobe_check.py "$ZIP38"
    python offline.py

For the baseline, use a separate copy of the same tree with court.ts and batches.ts from ac114cd. Repeat the trace with the same fixture. The original baseline ran before the scene inventory assertion was added. The log includes movement, collision, classroom schedules, animation, visibility, storage and learning checks.

Automated runs used Chromium 154 with software rendering on Linux, temporary profiles and the browser sandbox disabled in the isolated runner. Keep normal browser security settings for play. A physical Windows GPU, Chrome, Firefox and Edge with default settings, longer human playtesting and qualified Pashto and audio reviews remain open. See the [Windows checklist](UPDATE-34.md). No owner decision is needed for the next pass.
