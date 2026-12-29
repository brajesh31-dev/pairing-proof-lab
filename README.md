# Pairing Proof Lab

![Original anonymous token pairing diagram](site/art/cover.svg)

Independent educational minimum/maximum assignment puzzle over small artificial integer matrices. Choose one unique column per row and optimize the sum; inspect the exact total, tie count, lexicographically first witness and actual SVG matching edges. No real hiring, pricing, allocation, medical, financial or physical use.

## Contents
- [Live site](https://brajesh31-dev.github.io/pairing-proof-lab/)
- [Puzzle index](site/work.html)
- [Pairing bench](site/bench.html)
- [Method](site/method.html)
- [Model](docs/MODEL.md)
- [Design](docs/DESIGN.md)
- [Accessibility](docs/ACCESSIBILITY.md)
- [Testing](docs/TESTING.md)
- [Security](SECURITY.md)
- [Contributing](CONTRIBUTING.md)

## Exact educational problem
For a fabricated n×n matrix of costs c[i,j], select a permutation π of columns and minimize or maximize the sum c[i,π(i)]. Each row and column appears exactly once. Native cost inputs are bounded integer0–9, n=3 or4 depending on the selected puzzle.

The independent implementation uses memoized dynamic programming over (row, used-column bitmask). For each available column, combine present cost with the optimal suffix. Terminal value0 and tie count1. Better total replaces prior best; equal total sums suffix tie counts. Iterating columns in increasing order preserves lexicographically first witness. Actual SVG edges join row index i at (85,45+80i) to selected column j at (315,45+80j); a selected cost table and highlighted applied matrix show the same witness.

Default Amber minimum total9, witness3·1·2, costs5/3/1, one optimum. Change row1/column3 cost from5 to9, minimum12 and two optima, witness1·3·2, costs7/4/1. Maximum is24, witness1·2·3. Equal4×4 has all costs3, total12 and24 ties; changing first entry to0 gives minimum9 and6 ties.

## Interaction
Choose synthetic puzzle and objective, edit integer costs. Changes remain draft until Apply and solve. Undo restores up to30 prior applied states; Reset returns Amber/min. Archive links carry one allowlisted puzzle key. No state persists or personal data is collected.

```mermaid
flowchart LR
 A[Draft synthetic matrix] --> B[Apply and objective]
 B --> C[Memoized row and used columns]
 C --> D[Optimal sum and tie count]
 C --> E[Lexicographic witness]
 E --> F[SVG pairing and table]
```

## Verification
Runtime uses local HTML/CSS/ES modules/SVG only. Node24 fixture independently enumerates all n^n column tuples, discards repeated columns, computes cost and sorts by objective, using lexicographic enumeration for tie order. Checks each original matrix and every single-cell edit0–9, plus all512 binary 3×3 matrices. Both min and max compared against exact optimum, tie count, witness and chosen sum.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

Actual hosted fixture reads real SVG line endpoints, selected edge row/column/cost metadata, applied highlighted cells and witness table. It checks native keyboard/touch, draft isolation, Apply/Undo/Reset, archive equal-cost puzzle, original diagrams, canonical pages, 404, no errors and overflow at four widths and both motion preferences. Pages requires Node and Chromium tests; CodeQL scans JavaScript/Actions. Observe final hosted results.

## Conceptual reference and scope
Princeton's official [Algorithms: AssignmentProblem](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/AssignmentProblem.html) supplies the general mathematical definition of minimum-weight complete bipartite matching. This project's small educational dynamic program, artificial examples, SVG artwork, text and design are independently authored; no source copied. No real-world assignments, hiring, allocation, pricing, financial, medical, physical, commercial or other decisions. No protected assets, audio, licensing grant, release or registry publication.
