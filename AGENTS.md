# Repository instructions

## Mission
Maintain FM Tactic Lab. Read README.md and docs/REQUIREMENTS.md first, then the relevant spec. The project is a public, read-only football simulation analytics dashboard and owner-only editor, not a football simulator, betting product or public SaaS. Do not reproduce Football Manager's interface or proprietary artwork; use an original visual identity.

## Working agreement
- Inspect Git status, existing code and the relevant specification. Do not reset, discard or overwrite unrelated user edits.
- Plan in a few bullets; implement a coherent small slice; do not implement future phases without instruction. If requirements conflict, ask rather than silently invent behaviour. Record intentional deviations.
- Keep dependencies minimal, use npm and commit the lockfile. Use installed version documentation; no framework swaps. Strict TypeScript, no unexplained `any`, no ignored build/type errors.
- Use App Router, server components by default and client components only for interactions/charts/forms. Follow existing conventions; use Tailwind tokens and shadcn/ui primitives in original layouts. Recharts for charts; Lucide icons.
- Use UK English in user-facing copy. Prefer meaningful names, small composable functions, and comments explaining why, not what.
- Keep domain calculations in pure typed functions independent of React/DB. Validate inputs with Zod and enforce database constraints. Use generated Supabase types and explicit select fields. No service-role/secret key in app code; server actions use the user's session and RLS. Never treat hidden buttons, proxy or environment variables alone as authorisation.
- Preserve nulls; no invented historical facts. Real and synthetic projects are separate; display provenance and sample size; never mix them. Exclude post-dismissal finals from default tactic comparisons and label them in detail screens. Follow docs/DATA_IMPORT.md and docs/REQUIREMENTS.md exactly.
- Use only personal assets and permitted data. No work repositories, customer information, employer code or secrets. Do not upload source workbook unless owner approves; commit reviewed sanitised fixture only.
- Accessibility: keyboard, visible focus, labelled controls, text alternatives for charts, no colour-only encoding, reduced motion. Use loading, empty, error, and retry states. Do not show misleading dummy metrics when data is absent.
- Run relevant tests, lint, typecheck and build at phase boundaries. Test admin security with real RLS policies before publication. Never run destructive commands, remote migrations, deploy, create cloud resources or publish without explicit owner approval.
- Report changed files, checks, decisions and outstanding limitations. Leave commits to the owner unless explicitly authorised.
- When switching agents, inspect Git status, the diff and recent commits.

## Documentation maintenance
- For database changes, run `npm run test:db` and `npm run seed:dry-run`. Follow docs/DATA_IMPORT.md for migration and import boundaries. Local PostgreSQL checks use simulated identities and cannot replace real Supabase session tests.
- Read the relevant section of docs/DEVELOPER_GUIDE.md. The guide describes implemented behaviour. The individual specifications and requested phase govern scope.
- Update docs/DEVELOPER_GUIDE.md with changes to workflows, decisions, limitations and tests.
- Review AGENTS.md and CLAUDE.md at each handoff. Keep shared working rules here and Claude-specific guidance in CLAUDE.md. Update affected guidance and README links when workflows change.
- Keep the populated research database read-only during verification. Use isolated staging for write tests. Never replay the initial import or use fixtures as a runtime fallback.
- Use concise UK English JSDoc for non-obvious contracts and inline comments for edge cases, data integrity, accessibility or authorisation decisions. Update comments when the behaviour changes. Check local links and keep credentials and private paths out of examples.

## Definition of done
Acceptance criteria in REQUIREMENTS, TESTING and DEPLOYMENT govern release. Never call a feature finished simply because it renders.
