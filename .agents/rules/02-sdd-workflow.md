# Spec-Driven Development (SDD) Workflow

## 1. Specification Location

- Store all feature specifications under `docs/specs/<feature-name>/` (e.g., `docs/specs/blog-migration/spec.md`).
- Keep the structure clean and markdown-based so it can be migrated smoothly to **GitHub Spec Kit** in the future.

## 2. Required Spec Structure

Before writing implementation code or tests for any non-trivial feature, draft or update `spec.md` with:

1. **Goal & Scope:** What is being built and what is explicitly out of scope.
2. **Data & Types:** Expected input/output shapes (`*.types.ts`) and validation rules.
3. **Edge Cases & Error States:** Expected `{ data, error }` handling for invalid inputs or failures.
4. **Acceptance Criteria:** Testable checklist that maps directly to TDD unit tests.

## 3. Execution Order

1. Clarify ambiguities with the user.
2. Finalize `spec.md` and get approval.
3. Write failing tests (TDD Red) based on Acceptance Criteria.
4. Implement minimal code to pass tests (TDD Green) and refactor within scope.
