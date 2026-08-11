# 🎨 Palette's Journal - Critical UX & Accessibility Learnings

## 2025-03-01 - Keyboard Accessibility for Custom Grid Components
**Learning:** In Tailwind CSS-based enterprise dashboards or POS systems, product cards and item grids are frequently built as clickable `div` elements to support rich visual layouts and nesting. While visually appealing, this leaves keyboard/screen-reader users unable to focus, discover, or activate cards.
**Action:** Make custom clickable components fully accessible by overlaying `role="button"`, `tabIndex={0}`, an `onKeyDown` event listener mapping Enter/Space keys, a descriptive `aria-label`, and `focus-visible:ring-2 focus-visible:ring-emerald-500` outline classes. This preserves the nested grid styling while ensuring 100% keyboard accessibility.
