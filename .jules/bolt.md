## 2025-08-11 - React Memoization and View Filtering
**Learning:** In interactive single-page POS systems, complex list filtering (e.g., product filters, date range filters) and multi-level loops (e.g., KDV calculation across nested order items) get re-computed on every single render cycle. Because other unrelated state variables (such as typed cart notes, discount fields, or modal toggles) update on every single keystroke, these heavy computations degrade performance.
**Action:** Always wrap search filter variables (`filteredProducts`) and aggregated statistics calculations (`accountingStats`) in `React.useMemo` to prevent unnecessary performance bottlenecks.

## 2026-08-23 - Status Badge Counting and Single-Pass Aggregation
**Learning:** In dashboards with filter tabs, computing badge counts by running `collection.filter(...)` inside a `.map()` loop for each tab re-scans the collection multiple times on every render cycle.
**Action:** Compute category/status counts in a single O(N) pass using `React.useMemo` to store counts in a map/dictionary object.
