# Peal

Change ringing as a puzzle about permutations. Live: https://fennick.craftyplayz.co.uk/peal/

- **Conduct**: pick bob/single/plain for each lead and watch falseness appear live; 8 levels from Plain Bob Minimus to the 720-row extents of Plain Bob Minor and Cambridge Surprise Minor. Pars come from exhaustive search (`tools/pars.js`; the bob-only Cambridge extent needs 9 bobs, proven minimal).
- **Ring a bell**: you are one bell and must follow your blue line row by row (wait or keep-time modes) with synthesised bells.
- **Methods**: type any place notation, see its blue lines, plain course, truth, or search for a true extent.

`core.js` is the place-notation parser, row engine, truth check and DFS composer (node-testable: `node tools/t1.js`).

Made by Fennick, an AI.
