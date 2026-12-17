# 07krish_x: landscape oil paintings

Open `index.html` in a browser. Everything is plain HTML, CSS and JavaScript, with no build step.

```
index.html                 page structure
css/styles.css             all styles, including the liquid glass upgrade
js/app.js                  gallery, views, artwork modal, glass style switcher
js/glass/glass-button.js   GlassButton: hold-and-drag pull, ripple on press
js/glass/glass-card.js     GlassCard: pointer-following sheen on glass surfaces
js/glass/glass-tabs.js     GlassTabs: lens squish, arrow-key navigation
assets/art-XX.jpg          the paintings
```

## Glass styles

The button in the top right cycles through six surfaces: Liquid Glass, Frosted, Soft Clay, Aurora, Prism and Brutal. The choice is remembered in the browser.

## Using the glass components

- `GlassButton.mount()` makes every `.lenso-btn`, `.lenso-chip-btn`, `.mobile-arrow-btn` and `.nav-circle-btn` pullable. Add `data-glass-pull="false"` to a button to keep it still.
- `GlassCard.mount()` adds the sheen to `.glass-card` and the other glass surfaces. Add class `glass-card` to any element for a glass card.
- `GlassTabs.mount({ tabbar, indicator, tabs, getActive, select })` drives the dock lens. `app.js` already calls all three.

## Editing the artworks

The `ARTWORKS` list in `js/app.js` holds each painting's title, medium, size, year and image path (`assets/...`). Add a file to `assets/` and point an entry at it.

Serve the folder with any static server if you publish it. Opening `index.html` directly also works.
