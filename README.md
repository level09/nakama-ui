# Nakama UI

A pirate UI kit drawn like a manga. Buttons made of rubber, toasts that arrive by snail phone, progress bars that burn. One stylesheet, one small script, no framework.

See every component live at [nakama.level09.com](https://nakama.level09.com).

## Use it

Copy `nakama.css` and `nakama.js` into your project.

```html
<link rel="stylesheet" href="nakama.css">
<script src="nakama.js" defer></script>

<button class="nk-btn" data-nk-rubber>Set sail</button>
```

The demo page loads three Google Fonts: Dela Gothic One, M PLUS Rounded 1c and Holtwood One SC. Every colour and font is a CSS variable that starts with `--nk-`, so you can swap them.

## Components

| Component | Markup | What it does |
| --- | --- | --- |
| Rubber button | `.nk-btn` with `data-nk-rubber` | Stretches toward the pointer when dragged, then springs back |
| Haki button | `.nk-btn--haki` | A black coat sweeps across on hover and focus |
| Wanted poster | `.nk-wanted` | A profile card with a bounty that counts up |
| Den Den Mushi | `data-nk-toast` or `Nakama.toast()` | Toasts delivered by a ringing snail phone |
| Vivre Card | `.nk-vivre` | A meter made of paper that burns away |
| Log Pose | `.nk-logpose` | A loader whose needle locks with `data-locked` |
| Poneglyph | `data-nk-poneglyph` | Text stays carved in runes until someone reads it |
| Helm | `.nk-helm` around a range input | A ship's wheel you steer |
| Dialog | `dialog.nk-dialog` | A native dialog that lands with speed lines |
| Devil fruit switch | `input.nk-fruit` | A checkbox styled as a switch |
| X marks the spot | `input.nk-x` | A checkbox |
| Speech bubbles | `.nk-bubble`, `data-nk-tip` | Callouts, alerts and tooltips |
| Voyage | `ol.nk-voyage` | Steps along a sea route |

Open the Markup toggle under any component on the demo page for the exact HTML.

## Script

```js
Nakama.toast("Land ho!")        // ring the snail
Nakama.bounty(el, 3000000000)   // raise a bounty
Nakama.init(container)          // wire up markup added later
```
