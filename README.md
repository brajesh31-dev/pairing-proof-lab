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

Actual hosted fixture reads real SVG line endpoints, selected edge row/column/cost metadata, applied highlighted cells and witness table. It checks native keyboard/touch, draft isolation, Apply/Undo/Reset, archive equal-cost puzzle, original diagrams, canonical pages, 404, no errors and overflow at four widths and both motion preferences. Pages requires Node and Chromium tests; CodeQL scans JavaScript/Actions. See the completed launch evidence below.

## Conceptual reference and scope
Princeton's official [Algorithms: AssignmentProblem](https://algs4.cs.princeton.edu/code/javadoc/edu/princeton/cs/algs4/AssignmentProblem.html) supplies the general mathematical definition of minimum-weight complete bipartite matching. This project's small educational dynamic program, artificial examples, SVG artwork, text and design are independently authored; no source copied. No real-world assignments, hiring, allocation, pricing, financial, medical, physical, commercial or other decisions. No protected assets, audio, licensing grant, release or registry publication.

## Verified launch (2026-12-29 UTC)

**[Live puzzle gallery](https://brajesh31-dev.github.io/pairing-proof-lab/) · [Editable pairing bench](https://brajesh31-dev.github.io/pairing-proof-lab/bench.html)**

Initial complete source commit `282ee9e1860c414a4e464613ede62a843006588d` contains exactly 36 original files and 59,973 bytes. The frozen manifest was checked by path, Git mode, size and blob hash.

| Evidence | Completed result |
| --- | --- |
| [Pages verification and deployment](https://github.com/brajesh31-dev/pairing-proof-lab/actions/runs/52570113349) | Node model tests, eight Chromium journeys and static deployment passed. |
| [CodeQL analysis](https://github.com/brajesh31-dev/pairing-proof-lab/actions/runs/52570113484) | Both JavaScript/TypeScript and Actions jobs passed and uploaded results, with full counted JS and workflow coverage. |
| Source oracle | 1,016 synthetic matrices and 2,032 exact minimum/maximum comparisons. |
| Additional independent oracle | 86,223 matrices; 172,446 objectives and 517,338 exact total/tie-count/witness assertions. |
| Live interaction | Native integer editing, draft isolation, equal optimal tie counts, maximum witness, Undo, Reset and 4×4 archive verified. |
| Repository health | Main only and zero open PRs and issues. All four GitHub alert views (CodeQL, Dependabot, Malware, Secret scanning) showed zero open when checked. |

### Walk through the proof

With the opening Amber puzzle, one unique minimum totals 9 with the column sequence 3 · 1 · 2. Its selected cell values 5, 3 and 1 are rendered in the applied matrix, witness table and real SVG connectors. When the first row's third value is increased from 5 to 9 using the native number field, the applied witness remains unchanged while only the draft matrix differs. Apply recomputes the optimum to 12, with two tied optima and a lexicographically first witness 1 · 3 · 2, costing 7, 4 and 1. Undo restores the opening puzzle; changing to Maximum gives 24 with the diagonal sequence 1 · 2 · 3. In the four-by-four Equal puzzle all values are 3, so all 24 column permutations have the same total12. Changing the upper-left value to zero gives a unique chosen pair for its first row, but leaves 6 optimal arrangements overall. The total9 and tie count6 are separate results: the first checks the value; the second counts all distinct equally optimal assignments. No fixture writes a false or stale result to the visual proof. The actual selected edge endpoints and chosen applied cells are derived independently from the solver's returned witness.

These are bounded abstract integer exercises. They do not incorporate any real person, employment decision, financial value, price or allocation. No third-party runtime package, background service or stored data is involved. Source-and-Pages publication only; no package, registry submission, release or license grant is implied. See [testing coverage](docs/TESTING.md) for exact run and verification details.
