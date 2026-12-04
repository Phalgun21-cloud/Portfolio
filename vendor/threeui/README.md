# Predictive Arc — exact source reference

Source: https://threeui.com/source-code/predictive-arc.json

Requested revision: `fa86582fc870`. Retrieved 2026-09-23.

`predictive-arc.json` preserves the complete registered bundle, including all 16
file paths, code strings, metadata and SHA-256 hashes. It is an offline source
reference, not a client-side import or an embedded documentation page.

The application uses the official `@designcodeio/threeui` package pinned to
`1.2.0`, with its public `PredictiveArcCanvas` export and `style.css` import.
The configured variant is `data-pixel`, dark mode, speed 1, hue 0, saturation 1,
brightness 1. The selected variant is Canvas 2D. Other collection variants use
WebGL and Three.js; the official package preserves the `three128` dependency
without replacing the application's existing Three.js version.

The component selection and lifecycle were compared with the registered source.
`tests/threeui-source.test.mjs` verifies every registered source hash, checks the
byte-exact reduced-motion renderer in `src/vendor/threeui`, and compares the
package renderer's drawing commands with the registered renderer over multiple
frames, modes, viewport sizes and pixel ratios.

Run: `node --test tests/threeui-source.test.mjs`.

Integration-only behavior lives in `PortfolioBackground.tsx` and `background.css`:
one fixed canvas, restrained pointer parallax, transparent section backgrounds,
glass card surfaces, readable dark/light compositing, a pause button, and a still
frame for reduced motion. None changes the authored renderer. The original
source has no pointer interaction for this variant; parallax is on its wrapper.

The archived sibling effects are not mounted. Their source asset paths are
preserved verbatim; the selected Data Pixel variant has no external assets.

ThreeUI is copyright (c) 2026 Meng To, MIT licensed. See LICENSE.
