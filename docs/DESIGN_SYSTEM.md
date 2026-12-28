# Design system

## Modern Football Editorial

The masthead, illustrated floodlights, cream scoreboard and double rule draw on vintage football programmes. Preserve the clarity of a research dashboard. Use the original illustration as decoration only, with all names and data rendered as HTML. The scene does not depict a verified venue.

## Tokens

See [globals.css](../src/app/globals.css) for the Tailwind theme.

| Token | Value | Use |
|---|---|---|
| background | #09162C | Navy canvas and type on paper |
| card / sidebar | #10203A | Raised surfaces, drawer |
| muted / border | #1B3152 / #485977 | Hover surfaces and rules |
| foreground / muted foreground | #F8F8F4 / #C2CCDE | Text and secondary labels |
| paper | #FFEDCC | Headings, masthead and scoreboard |
| primary / series-3 | #FF6953 | Active navigation and baseline |
| actual / expected | #76AAFF / #82B7FF | Other configurations |
| positive / negative | #87DFBD / #FF907F | Signed deltas, taking metric direction into account |
| warning / ring | #FBBF24 / #7DD3FC | Warnings and keyboard focus |

## Typography and layout

- Locally bundled Anton for masthead and figures, Fraunces Black for editorial headings, system sans with tabular figures for controls and tables. Use 14–16px body text and at least 12px for secondary text.
- At 1280px and above use horizontal navigation and a two-column results area. Below this use the keyboard-accessible drawer and stack the tables. Keep Baseline summary above Recent runs at every width. Maximum page width 1800px including 16–32px gutters. Keep the stadium illustration proportional at wide widths.
- Four project statistics share a cream strip. Below 1024px use two columns and move the decorative artwork below the project controls.
- Admin uses the same 1800px frame. The research desk pairs the stadium banner with the current project and a cream action bar. Keep the action bar on edit pages with a compact heading so forms start near the top. Separate run numbers from configuration names and pad interactive rows on both sides.
- Full-width chart with labelled controls and a native table disclosure. Asterisks identify baseline runs, daggers indicate post-dismissal data. Leave gaps for unavailable values. Display direct value labels from 768px, with the tooltip and table available at all sizes. Disable chart animation.
- Extend the table region 12px on either side to keep cell text aligned with section headings. Use the same row highlight on hover and when a link inside the row has focus. Keep sample coverage alongside configuration names. Preserve labelled horizontal scroll regions and avoid page-wide overflow. Stack checkpoint details on narrow screens.

## Reusable component inventory
- AppShell, Masthead/NavDrawer, ProjectPicker, PageHeader, ProvenanceBadge, StatusBadge
- StatCard (label, value or null, caption, coverage), MetricValue, MetricSelect, CheckpointSelect, FilterBar
- ChartPanel, RunPerformanceChart, ConfigurationComparisonChart, AccessibleChartTable
- RunTable, ConfigurationTable, RunDetailMetrics, DismissalNotice, DataCoverage
- EmptyState, ErrorState, LoadingSkeleton, FormField, ConfirmDialog (when destructive future actions exist), Toast/live status
- shadcn/ui Card, Button, Select, Table, Badge, Sheet, Input, Label, Alert, Tabs if genuinely useful. Use icons alongside labels, no fake action controls.

## Accessibility and interaction
Semantic landmarks, skip link, h1 per route, meaningful headings, proper form labels/error associations, dialog focus traps and escape, current navigation via aria-current, keyboard select, focus restoration, reduced-motion chart animation off, visible action pending/disabled, aria-live on results/status. All metrics readable with screen reader and without colour. Show meaningful empty state or skeleton, no lorem ipsum or decorative numbers. Test 320/375/768/1024/1440px and 200% zoom.

## Branding
Italicised FM Tactic Lab wordmark and illustrated floodlight motif. No copyrighted screenshot/asset replication. No fabricated trophy or claims. Optional original pitch graphics after MVP.
