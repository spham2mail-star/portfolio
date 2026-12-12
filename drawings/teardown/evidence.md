# Teardown drawings: evidence record

Built with Jakub Krehel's teardown skill (MIT, copied to tools/teardown; last published version, commit 592aedc of github.com/jakubkrehel/skills).
Intended use: tap-to-expand exploded views on the site, viewed at roughly 360–1200 px wide. Output: per-part SVG ink in img/teardown/<id>.json.

| Drawing | Feature group | Evidence | Notes |
| --- | --- | --- | --- |
| apex | Octagon cover, side bumpers, gasket, PCB + daughter module, ribbed base, 4 screws | Features visible in a photograph (img/apex-next-exploded.webp) | Proportions estimated; internals beyond the render omitted |
| hifi | Body, e-ink window, ANO wheel, ESP32, DAC, microSD, 3.5 mm, USB-C, 1200 mAh cell | Steven's stated parts list + site mockup | Layout is a concept; dimensions estimated |
| keyboard | 60% ANSI case, foam, PCB, plate, switches, pink stems, keycaps | Steven's description (60%, white switches, pink stems, grey caps, dark grey case) | Generic layout, typical dimensions |
| iem | Shell, dynamic driver, nozzle, tip, 2-pin cable | Hidden/unspecified construction: illustrative | Not Moondrop's design |
| mouse | Shells, skates, PCB, battery, wheel | Illustrative | Not Endgame Gear's design |

Rebuild: `node drawings/teardown/build-parts.cjs` (all) or with drawing ids.
Proof sheets: `cd drawings/teardown && node ../../tools/teardown/scripts/proof.cjs drawing.json proof/ --quick`
