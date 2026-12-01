## Package manager

Use bun, not npm, in `frontend/`: `bun install`, `bun add`, `bun run <script>`, `bunx`. `bun.lock` is the only lockfile.

- Run tests with `bun run test` (Vitest). `bun test` starts bun's own test runner.
