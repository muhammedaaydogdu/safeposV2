# Palette's UX & Accessibility Journal

This journal contains critical learnings on user experience and accessibility patterns discovered while working on SafePos V2.

## 2025-02-28 - Interactive Division Elements Lacking Keyboard Access
**Learning:** React/Tailwind applications often use styled `div` elements with `onClick` handlers for grid items, lists, or card layouts to simplify styling. However, these elements are completely invisible to screen readers as interactive controls and cannot be focused or activated via keyboard navigation.
**Action:** Always enrich interactive `div` elements with `role="button"`, `tabIndex={0}`, standard `focus-visible:` outlines/rings, and `onKeyDown` handlers for the Enter and Space keys.
