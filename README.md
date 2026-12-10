# The Color Analysis of Capitalism

What if we gave consumer products the same color analysis we give ourselves? An interactive story about the colors of 1,410 consumer packs from 944 brands across 33 product types, drawn from Open Food Facts and Open Beauty Facts, and the lifestyle qualities each pack claims in its own text.

## Running it

The site is static. Open `index.html` in a browser, or serve the folder with `python3 -m http.server`. On GitHub Pages it is served from the repository root.

## Files

- `index.html`: the article, six short sections that start from a single shampoo bottle, with the full analysis (specificity map, model results, coherence test, lifestyle palettes) in the expandable methodology at the end
- `css/v5.css`, `css/story.css`: styles
- `js/story.js`: the opening bottle and its lavender, the four greens, the lookalike game and the guessing-game chart
- `js/core.js`: shared helpers and the enriched pack table; `js/acts1.js`: package experiment, product wall, shade explorer; `js/acts2.js`: specificity map, doppelgängers, model chart; `js/acts3.js`: lifestyle lookbook, seasons, Build Your Own Brand, methodology figures
- `data/story.js`: curated findings for the story (hero palette, shade neighborhoods, biographies, coherence of promises and aisles), written by `analysis/eda/story_data.py`; `img/feat/`: larger photos of featured packs and the hero's color-region overlays from `analysis/eda/story_hero.py`
- `data/data.js`: packs, measured palettes and final claim codes; `data/v5.js`: results of the analyses below; `data/findings.js`: aisle summaries and method examples; `data/claims.csv`: claim codes per pack
- `analysis/eda/`: the analyses behind the story, including shade neighbourhood tests with aisle and brand controls and Benjamini–Hochberg correction, aisle specificity, lifestyle palettes, season clusters, doppelgänger pairs, brand-grouped models, and `export_site.py`, which writes `data/v5.js`
- `img/`: pack photo sprites and method images

Photos and product data come from Open Food Facts and Open Beauty Facts contributors under the Open Database License, with images under CC BY-SA.
