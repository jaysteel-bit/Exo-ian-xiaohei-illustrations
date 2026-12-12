# QA checklist

Must pass: 16:9; clean white; a named Exo character performs the core action (not decoration); fresh metaphor; main subject <= 60% of frame; one idea; 3-6 short readable notes; orange only for paths, red only for problems/results, blue only for system notes; character colors match `roster.json`; at most 3 characters.

Run `node scripts/qa-explainer.mjs` (page) or `--image` (raster) first; the numeric gate catches most of the list below. Redo when: corner title appears; character is a cute mascot or emoji; looks like a slide or flowchart; too many nodes/arrows; paragraphs of text; cream/gray/gradient background; real UI screenshot; misspelled notes; character colors drift (e.g. EXA turns navy, Launch turns pink); Concierge drawn as a sphere.

Fixes: too plain -> make the character the actor and add one strange but logical object. Too busy -> delete nodes, keep one action and 3-5 notes. Too cute -> "deadpan, blank, not a mascot". Too PPT -> remove title, borders, grids and extra arrows. Looks like an old example -> keep the meaning, swap the object and the action.

A good result makes the reader think "that is a bit odd" and then understand the structure within one second.
