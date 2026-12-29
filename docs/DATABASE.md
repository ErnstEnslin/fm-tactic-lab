# Database and security

The [schema migration](../supabase/migrations/20261228000100_schema_and_rls.sql) defines tables, constraints, grants and row-level security. The [generated TypeScript types](../src/types/database.ts) describe the public schema. Follow the [fresh database setup](DEPLOYMENT.md#fresh-supabase-setup) only for a new environment.

## Entity map

```mermaid
erDiagram
  PROJECTS ||--o{ CONFIGURATIONS : contains
  PROJECTS ||--o{ RUNS : contains
  CONFIGURATIONS o|--o{ RUNS : tested_in
  RUNS ||--o{ CHECKPOINTS : records
  AUTH_USERS ||--o| ADMIN_USERS : allowlisted
```

## Integrity rules

A project groups runs under one research context. A partial unique index allows at most one baseline configuration per project. The composite foreign key keeps a run and its configuration in the same project. Run numbers are unique within each project and checkpoint types are unique within each run.

The editor keeps provenance fixed. Create a separate project when the research context changes. Application users have no delete grants. Mark an unfinished run abandoned or hide the project to preserve its history.

## Atomic save contract

The [save_run migration](../supabase/migrations/20261228000200_save_run.sql) defines a security-invoker function. It verifies owner membership, validates the JSON keys and types, then inserts or updates the run and up to two checkpoints. An existing run must belong to the submitted project. The function binds checkpoints to the saved run and rejects duplicate stages.

Omitting a checkpoint preserves it. Clearing an observation saves null. Completed runs require final data, planned runs cannot have observations and a sacked run's final must be marked post-dismissal. A failure rolls back the whole call, including an earlier valid checkpoint. The [integration suite](../tests/integration/database.test.ts) exercises these guarantees. Direct administrative imports must independently respect the [research rules](REQUIREMENTS.md#comparison-rules-authoritative).

## Auth and publication

- Disable public sign-ups. Provision the owner in Supabase Auth and add only their verified user ID to the membership table. Keep credentials out of fixtures and source control.
- The [guard](../src/lib/auth/require-admin.ts) verifies the user with Supabase Auth and checks membership before private reads and writes. A valid session alone does not grant owner access.
- The anonymous public client reads only published research, even for an owner viewing public pages. Review all notes and source references before publication. A published project's fields can be accessible through the API even when the UI omits them.
- Test direct API access with anonymous, non-owner and owner clients in [isolated staging](TESTING.md#security--integration-release-blocker). Never use privileged keys in the app.
