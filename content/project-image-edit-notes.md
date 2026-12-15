# Project image cleanup

Edited all eleven project illustrations with the built-in image generation editor.

Prompt applied to each original image: remove decorative background waves, dot grids, particles, wire meshes, atmospheric gradients, ornamental holographic rings and floor reflections. Replace the backdrop with solid #171717 (RGB 23, 23, 23). Preserve meaningful foreground diagrams, text, code, icons, arrows, connections, artwork, framing and aspect ratio. Use neutral charcoal panel interiors and reduce ambient neon haze. Preserve neural network connections, the Pokedex map, the medical heart and ECG, and the guessing game's numbered circles.

The replacements use the existing filenames in `dist/images/Portfolio Project Images/`, and the project pages load WebP covers made from them with `scripts/make-covers.py`. The original assets remain recoverable from Git history. Generated near-neutral dark pixels are normalized with `scripts/normalize-image-backgrounds.ps1` to match the requested background color exactly.
