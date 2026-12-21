# P0: Mythic Saga Display — original typography (ChatGPT)
**Zane's new highest-priority art request, 2026-12-21.** Please integrate before Phase 4 UI polish.

The original hand-drawn vector-style display face matches the engraved gold and teal UI: tapered blade serifs, angular stone-cut letter silhouettes, lining tabular digits, and small capitals for lowercase input. It is a usable monochrome font (apply game colours, bevel/gradient, and shadows with CSS); not a bitmap or baked button label.

## Files
- `public/assets/fonts/MythicSagaDisplay-Regular.woff` — web and Capacitor bundle.
- `public/assets/fonts/MythicSagaDisplay-Regular.ttf` — desktop install and fallback.
- `docs/build_mythic_font.py` — reproducible original glyph outline generator (requires Python and fontTools; source uses no third-party glyphs).
- `docs/mythic_font_specimen.png` — sample rendered directly from the TTF.

## Suggested Claude integration
Use the custom font for screen headers, primary button labels, section titles, unit names, rarity/tier badges and quest labels. Keep the existing legible sans-serif for longer descriptions, tiny stats, accessibility captions and fallback languages. The face is deliberately small-cap, not a full lowercase text typeface.

```css
@font-face {
  font-family: "Mythic Saga Display";
  src: url("./assets/fonts/MythicSagaDisplay-Regular.woff") format("woff"),
       url("./assets/fonts/MythicSagaDisplay-Regular.ttf") format("truetype");
  font-weight: 400 600;
  font-style: normal;
  font-display: swap;
}
:root {
  --font-display: "Mythic Saga Display", Georgia, serif;
}
```

Adjust URL root to existing asset resolver / Vite base. This is a single static regular face, not a variable font; if the stylesheet needs exact weight mapping use 400. Use restrained letter spacing (0.025em) and line-height 1.15–1.25. Gold labels: pale gold #fff6d6, gold #f3d98a, dark shadow #0b1420. Test at 14–18 CSS px and avoid styles that distort the angular contours.

107 mapped characters: ASCII letters, digits, punctuation, typographic quotes, dash variants, ellipsis, multiplication sign and bullet. Non-Latin and accented text will need the fallback or a later expanded glyph set. No copied outlines or external font dependencies.

Verified locally by loading/rendering the TTF, inspecting the specimen, and reopening the WOFF. Actual webview/app testing and owner approval remain pending. This is an art delivery only; no gameplay or CSS files modified.
