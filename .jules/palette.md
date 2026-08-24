## 2025-05-18 - Replacing focus:outline-none for Navigation Controls
**Learning:** Standardizing focus indicators by replacing `focus:outline-none` with `focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:outline-none` ensures key-based navigation remains visible while mouse interaction remains clean.
**Action:** Always verify header and navigation controls use `focus-visible` ring utilities alongside ARIA attributes (`aria-expanded`, `aria-label`, `aria-current`).
