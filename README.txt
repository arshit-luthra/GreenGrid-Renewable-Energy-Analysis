GREENGRID DASHBOARD — HTML / CSS / JAVASCRIPT VERSION

Files:
- index.html          Main dashboard page
- css/styles.css      All dashboard styling
- js/dashboard.js     Dashboard interactions and comparison calculations
- js/chart.umd.js     Local Chart.js library (bundled; no CDN needed)

HOW TO RUN:
1. Extract the ZIP folder.
2. Open index.html in Chrome, Edge, or Firefox.
3. The dashboard works offline; no Python, Flask, installation, or internet connection is required.

FEATURES:
- Overview KPIs and charts
- Searchable, sortable, filterable state explorer
- Click a state row to open its profile
- Technology mix charts and group summaries
- Descriptive statistics, Lorenz curve, correlations, hypothesis tests, outliers
- PCA, MDS, Isomap and K-Means visualisations (precomputed from the supplied dataset)
- State comparison with browser-side Euclidean, Manhattan and cosine calculations
- Dark mode and enriched CSV export

DATA:
The original Python analytics were run against the CSV included in the uploaded project.
The calculated dashboard data is embedded in index.html, so the app does not need a backend.
The source data snapshot is dated 2026-08-31, as reported by the original project.
