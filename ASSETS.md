# MineWave assets

Headings use Outfit Bold (700). Body text uses the same locally bundled Outfit variable font.

The original project screenshots are in `public/garden.png` and `public/cathedral.png`. The last two cathedral uploads were identical. The working titles and accessible descriptions in both languages live in `src/projects.js`.

The navbar plays the transparent `public/mw-nav.gif` loop (17 frames, 1.36 seconds). The footer, favicon and reduced-motion navbar use `public/mw.png`. Wave Map shows the garden build and an availability message until a live URL is available.

The directory in `src/members.json` and thumbnails under `public/heads` are a snapshot from the [MineWave Wrapped player index](https://mine.w4ve.xyz/wrapped/data/_index.json) and its public heads folder.


## Logo animation

The homepage animates the inline SVG in Wordmark. The two GIFs in `exports/` capture the same 1.9-second transition at 960 × 300 and 50 fps, with a 1.6-second hold on the name before each replay. Use `minewave.gif` for the site background color or `minewave-transparent.gif` over a dark surface. These files are separate from the site bundle.
