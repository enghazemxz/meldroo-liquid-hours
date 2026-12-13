# Meldroo — Liquid Hours

A standalone HTML Canvas demonstration of transferring hours between Design and Development from a shared 40-hour pool.

## Run
Open `index.html` in a modern browser. No npm installation or build step is needed. The demo loops automatically. During an idle moment, click the transfer bar to switch to interactive mode, then click it again after the animation finishes to reverse the transfer. Enter or Space also works when the canvas is focused. Use the bottom-right button to resume the loop.

## Implementation
- HTML Canvas 2D and vanilla JavaScript
- Smooth-min signed distance fields and marching squares for connected fluid silhouettes
- Damped travelling waves, animated droplets, and interpolated liquid levels
- Embedded background and brand mark

The original HTML is preserved unchanged. It references optional local General Sans and Cabinet Grotesk fonts, which are not included; the browser can use the declared fallback fonts. This is a visual prototype, not a production allocation or billing system.

Made for Meldroo — https://meldroo.com/ — @meldroo.hq

Before redistribution or reuse, confirm the applicable rights to the embedded assets and the license granted by the author.
