## 2025-08-11 - React Memoization and View Filtering
**Learning:** In interactive single-page POS systems, complex list filtering (e.g., product filters, date range filters) and multi-level loops (e.g., KDV calculation across nested order items) get re-computed on every single render cycle. Because other unrelated state variables (such as typed cart notes, discount fields, or modal toggles) update on every single keystroke, these heavy computations degrade performance.
**Action:** Always wrap search filter variables (`filteredProducts`) and aggregated statistics calculations (`accountingStats`) in `React.useMemo` to prevent unnecessary performance bottlenecks.

## 2026-08-16 - Single-pass Status Aggregation vs In-render Array Filtering
**Learning:** Rendering status tab buttons in list views by executing `orders.filter(o => o.status === status).length` inside `.map()` creates an $O(N \times T)$ complexity (where $T$ is the number of tabs) on every render.
**Action:** Compute status counts in a single $O(N)$ pass using `useMemo` to return a count map for tab count badges.
