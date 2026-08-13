# Palette's Journal - Critical UX/Accessibility Learnings

This journal documents critical learnings discovered regarding user experience, usability, and accessibility constraints or patterns.

## 2025-03-03 - Native Interactivity and Focus States in Product Catalogs
**Learning:** Designing complex grids (like product item displays in POS/Kasa applications) using static `div` elements with `onClick` handlers creates severe accessibility barriers. Screen readers fail to recognize them as actionable, and they are completely inaccessible to keyboard-only navigation because they lack tab indexing and focus rings.
**Action:** Always use native `<button type="button">` wrappers or appropriate `role="button"` + `tabIndex={0}` for interactive list items, combined with clear focus-visible rings (`focus-visible:ring-2 focus-visible:ring-emerald-500`) and comprehensive `aria-label`s to communicate critical state (e.g. price, name, cart quantity).
