# Meldroo — Liquid Sign-In

A visual sign-in/sign-up transition using vanilla JavaScript and Canvas 2D. The original TIDE animation uses two coupled damped-spring surfaces (48 nodes each), a fixed simulation step and ballistic spray. It is a stylized liquid effect, not a full fluid solver.

## Try it

Open `index.html` in a modern browser. The animation loops automatically. Click the canvas to enter interactive mode and switch forms; use the bottom-right button to resume the loop. No npm, build step or external JavaScript libraries are needed.

## Source

- `index.html`: canvas setup, styles, typography and drawing helpers.
- `tide.js`: original spring solver, motion, composition and interaction.
- `background.jpg`, `wordmark.png`: Meldroo visual assets.

The preview uses locally installed General Sans and Cabinet Grotesk when available, otherwise fallback fonts. Font binaries are not distributed.

This is a visual prototype: the canvas-drawn forms do not perform authentication or submit credentials. Video rendering scripts are intentionally excluded.

Created for [Meldroo](https://meldroo.com/).
