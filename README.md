# Nakama UI

[![Nakama UI demo page: the title, a wanted poster and three buttons on a blue sunburst](preview.png)](https://nakama.level09.com)

A UI kit for anyone who looked at a design system and thought it needed more piracy. The buttons are rubber, the toasts arrive by snail, and the progress bars are on fire. Two files, no framework, no adult supervision.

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
| Cannon | `.nk-btn` with `data-nk-cannon` | Recoils and fires a ball when clicked |
| Eyepatch | `.nk-peek` with a `.nk-patch` button | Shows and hides a password |
| Lookout | `.nk-mate`, `data-asleep` | An avatar that visibly falls asleep |
| Treasure chest | `details.nk-chest` | A disclosure whose lid opens |
| Parrot | `data-nk-parrot` | Copies text, then repeats it back |

Open the Markup toggle under any component on the demo page for the exact HTML.

## Script

```js
Nakama.toast("Land ho!")        // ring the snail
Nakama.bounty(el, 3000000000)   // raise a bounty
Nakama.init(container)          // wire up markup added later
```
