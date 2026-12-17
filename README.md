# 07krish_x site

Open `index.html`. No build step.

```
index.html               page
css/styles.css           styles and glass layer
js/app.js                gallery, views, artwork modal, glass style switch
js/glass/glass-card.js   GlassCard
js/glass/glass-button.js GlassButton
js/glass/glass-tabs.js   GlassTabs
assets/                  paintings
```

## Components

| Component | Markup | Options |
| --- | --- | --- |
| GlassCard | `data-glass-card` | `data-material="clear\|tinted"`, `--glass-blur` (3px), `--glass-tint` (0.62), `--glass-radius` (28px) |
| GlassButton | `data-glass-button` | `data-size="sm\|md\|lg\|xl"` (32/40/48/64px), `data-pull="false"`, `data-tempo="quick"`, `data-glass-group` to melt neighbours |
| GlassTabs | `data-glass-tabs` on a `.lenso-tab` list | `data-size="sm\|md\|lg"` (28/32/40px), `data-orientation="vertical"` |

Glass refreshes with its backdrop automatically, so there is no `live` switch.

Call `GlassButton.setTempo("quick")` to set the label speed for the whole page.
