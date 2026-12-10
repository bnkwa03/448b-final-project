# What kind of lifestyle is a color selling you?

An interactive visual explainer on whether the colors of consumer packaging signal the lifestyle a product claims. It uses 1,410 packs from Open Food Facts and Open Beauty Facts, with colors measured from shoppers' photos and claims coded from each pack's own text.

## Running it

The site is static. Open `index.html` in a browser, or serve the folder with any static server, for example `python3 -m http.server`. On GitHub Pages it is served from the repository root.

## Files

- `index.html`, `style.css`, `v3.css`, `dark.css`, `layout.css`: page and styles
- `story.js`: method and aisle charts; `v3.js`: claims, palettes, shade explorer, game and guessing chart; `byob.js`: Build your own brand
- `data/`: packs, palettes and final claim codes (`data.js`), claim tables (`explore.js`), guessing models (`predict.js`), aisle chart and method examples (`findings.js`)
- `analysis/`: scripts that build `explore.js` and `predict.js`
- `img/`: pack photo sprites and method images

Photos and product data come from Open Food Facts and Open Beauty Facts contributors under the Open Database License, with images under CC BY-SA.
