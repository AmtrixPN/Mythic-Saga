# Mythic Saga Numbers — original companion typeface

- `public/assets/fonts/mythic_saga_numbers.woff` — web/Android.
- `public/assets/fonts/mythic_saga_numbers.ttf` — installation and fallback.
- `docs/build_mythic_numbers.py` — reproducible generator, derived from our original commissioned display glyphs, with thicker, more uniform strokes and simplified terminals. No third-party glyphs.
- `docs/mythic_numbers_specimen.png` — verified render.

107 mapped characters, including ASCII, common punctuation and small capitals. Every digit has 610-unit advance. Use for currencies, HP, XP, ATK, DEF, REC, timers and compact stat labels; retain Display for titles and Nunito/body fallback for lengthy descriptions and unsupported scripts. One static face, not variable.

Claude: resolve `font.numbers` through the central asset registry, register an @font-face and use it on numeric UI. Do not replace the existing display or body font globally. Compare 12–18px readability on Android WebView and verify tabular counter alignment.

Artwork is original; owner approval pending.