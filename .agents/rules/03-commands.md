# Package Manager & Quality Commands

## 1. Package Manager

- Always use **`npm`** (never switch to `pnpm`, `yarn`, or `bun`).

## 2. Quality Gates Execution

Because this MVP may not have all scripts configured in `package.json` yet:

- Always inspect `package.json` first before running quality gate commands.
- Use available scripts (e.g., `npm run lint`, `npm run build`).
- If Prettier, Type Check (`tsc --noEmit`), or a Unit Test runner (e.g., Vitest) is missing:
  1. Do **not** silently install packages or modify `package.json`.
  2. Notify the user which quality gate is missing and propose adding the script/tool with its trade-offs.
  3. Run `npx tsc --noEmit` directly if TypeScript is installed and no `typecheck` script exists.
