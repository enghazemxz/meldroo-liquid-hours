# Meldroo — Liquid sign-in (branded revision)

A 7.2-second, 1080×1920, 60 fps Canvas/JavaScript loop based on the existing TIDE animation. Authentication is a visual demo. No voiceover or sound is included.

## Preview
Open `index.html` in Chrome/Edge. Click the card to switch to interactive mode and switch between forms. The bottom-right button resumes the automatic loop. `index.html` embeds the supplied brand images and does not require npm.

## Brand fonts
The exact V9 fonts are referenced, not included in this package. Copy the following existing files from your motion project's `public/fonts/` folder into a new `fonts/` directory next to `index.html`:

- CabinetGrotesk-Bold.otf
- CabinetGrotesk-Extrabold.otf
- GeneralSans-Regular.otf
- GeneralSans-Medium.otf
- GeneralSans-Semibold.otf

The preview also tries installed local fonts. Without those files, it falls back to Inter Display/Inter/Arial. The supplied MP4 was rendered with Inter fallback because the brand font binaries were not available in the attached skill or render environment. To render with the exact brand fonts, add them and rerun the rendering script. Font files are never bundled.

## Edit and render
`template.html` contains the canvas and typography helpers; `tide.js` contains the existing spring solver, motion and composition; `background.jpg` and `wordmark.png` are the exact assets from the provided V9 skill archive. Run `python build.py` after editing either source file to update `index.html`.

To render, install Python, FFmpeg on PATH and Playwright (`python -m pip install playwright`, `python -m playwright install chromium`). Run `python render.py`. On Windows, `RUN.bat` opens the preview; `RENDER.bat` rebuilds and renders the MP4. `python render.py --preview` only generates sample frames. Rendered MP4: `tide-branded-reel.mp4`.

## Revision scope
Removed experiment series labels and footer. Used actual V9 logo and grid, palette, heading/UI font declarations and handle. Kept the 96-node coupled spring motion and timing intact. The code panel intentionally extends below the conservative V9 narration-caption area because this is a code showcase rather than a narrated reel; its right edge is within x920 of the 1080px canvas.
