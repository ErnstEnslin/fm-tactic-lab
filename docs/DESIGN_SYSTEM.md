# Design system

**Direction:** original, dark football intelligence dashboard, not a clone of FM. Data-rich but readable. Professional portfolio, no generic promotional hero or unnecessary cards.

## Tokens (CSS variables mapped to Tailwind and shadcn/ui)
| Token | Value | Use |
|---|---|---|
| background | #0B1017 | Canvas |
| card / sidebar | #141C26 | Elevated surface |
| muted surface | #1A2531 | Hover and secondary surfaces |
| border | #263342 | Dividers and card edges |
| foreground | #F1F5F9 | Main copy |
| muted foreground | #94A3B8 | Secondary labels, axis ticks |
| primary | #22C55E | Positive data, main action, active navigation |
| primary foreground | #0B1017 | Button text on green |
| actual | #22C55E | Actual observations |
| expected | #38BDF8 | Expected observations |
| negative | #F87171 | Adverse movement |
| warning | #FBBF24 | Sacking/provenance caveats |
| focus | #7DD3FC | 2px visible ring with offset |
| comparison series | #22C55E, #38BDF8, #C4B5FD, #FBBF24 | Named configurations, with direct labels/distinct marks |

Use semantic tokens, not hard-coded utility colours sprinkled across components. Test contrast (WCAG AA target) in real browser; dark border is decorative and not sole focus/control cue. Use neutral grey for unknown values, text/dash for missing. Warning icons plus explicit words; green isn't always good (GA/xGA lower better).

## Typography and density
Inter (via locally bundled next/font assets if available; fallback system sans), tabular numerals. Main title 28–32px/1.2, page titles 24px, card titles 16–18px, data 28–32px, body 14–16px, secondary labels >=12px. Avoid uppercase long phrases. Spacing 4/8/12/16/24/32px; 10–12px radius, 1px border, restrained shadow. Labels above numbers. Use line charts only for ordered checkpoints/events, not categorical configurations.

## Layout blueprint
Desktop >=1280: 240px sidebar, sticky header (~64px), main 24–32px gutters; content max 1500px. 
```
[ FM TACTIC LAB ] | [ Brentford Tactical Research       Project select ][ status ]
[ Overview       ] | [ Baseline avg ] [ Best points ] [ Finished runs ] [ Configs ]
[ Experiments    ] | [ Performance by run (2/3)      ] [ Baseline summary (1/3) ]
[ Compare        ] | [ Checkpoint select / metric select; chart and legend        ]
[ Methodology    ] | [ Configuration results (table)                            ]
[ About          ] | [ Recent runs / view details                                ]
[ Owner sign in  ] | [ Independent fan project                                 ]
```
Tablet 768–1279: collapsible sidebar or header navigation; 2-column KPIs, chart full width if needed. Mobile 320–767: header/logo + accessible menu, project select full-width, 2 KPI columns where space permits otherwise 1. Tables inside labelled scroll containers with visible horizontal scroll; details use stacked metric groups. No page-wide horizontal overflow. Keep actions within thumb reach; touch targets preferably 44px.

Overview chart: categorical runs with bars, baseline runs distinguishable via labelled series or shape; nulls gap not zero; xPTS cyan, points green, excluded grey with explicit label; axis label includes units. Comparison: labelled bars per config, baseline line only if available, adjacent table gives numbers, n and delta. Provide native accessible data table for charts (no chart-only data), tooltip usable without hover alone. Use consistent units, avoid 3D/dual axes/radar chart for sparse data.

## Reusable component inventory
- AppShell, Sidebar/NavDrawer, ProjectPicker, PageHeader, ProvenanceBadge, StatusBadge
- StatCard (label, value or null, caption, coverage), MetricValue, MetricSelect, CheckpointSelect, FilterBar
- ChartPanel, RunPerformanceChart, ConfigurationComparisonChart, AccessibleChartTable
- RunTable, ConfigurationTable, RunDetailMetrics, DismissalNotice, DataCoverage
- EmptyState, ErrorState, LoadingSkeleton, FormField, ConfirmDialog (when destructive future actions exist), Toast/live status
- shadcn/ui Card, Button, Select, Table, Badge, Sheet, Input, Label, Alert, Tabs if genuinely useful. Use icons alongside labels, no fake action controls.

## Accessibility and interaction
Semantic landmarks, skip link, h1 per route, meaningful headings, proper form labels/error associations, dialog focus traps and escape, current navigation via aria-current, keyboard select, focus restoration, reduced-motion chart animation off, visible action pending/disabled, aria-live on results/status. All metrics readable with screen reader and without colour. Show meaningful empty state or skeleton, no lorem ipsum or decorative numbers. Test 320/375/768/1024/1440px and 200% zoom.

## Branding
Simple custom wordmark FM Tactic Lab + flask/football pitch icon (Lucide, no club crest dependency). No copyrighted screenshot/asset replication. No fabricated trophy or claims. Optional original pitch graphics after MVP.
