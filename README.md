# Meldroo Liquid Auth

A real HTML sign-in/sign-up UI with the liquid transition adapted from Meldroo's original TIDE animation. The input fields and buttons are DOM elements; only the liquid overlay is drawn with Canvas 2D. The 96-node coupled damped spring solver, droplet effect, and fixed 120 Hz simulation step come from the original reel. The card switches on user interaction, not an automatic video loop.

## Run
Open `index.html` in a modern browser. No npm, build step, or external JavaScript dependencies. Try **Create an account**, then **Sign in**. Password visibility and native form validation work. The page does not send credentials anywhere; connect the submit handlers in `tide.js` to your own authentication backend.

## Files
- `index.html`: accessible form markup.
- `styles.css`: responsive layout and styling.
- `tide.js`: original fluid solver and drawing functions adapted to the interactive DOM interface.
- `wordmark.png`: Meldroo logo from the supplied source.

The fluid transition is designed for the desktop two-column layout. Narrow screens use a single-column form with a static brand header; reduced-motion users get an instant transition. Fonts use local installations or system fallbacks. Brand assets are not a grant of trademark rights. Confirm redistribution rights and choose a license before publishing.

Created by [Meldroo](https://meldroo.com).
