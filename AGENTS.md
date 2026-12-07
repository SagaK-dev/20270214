# Development guidelines

This repository is a static countdown page, not a general-purpose timer framework.

- Read the relevant implementation and tests before editing.
- Preserve the visible design, exam dates and completion behavior unless the task requests a change.
- Keep dates in config.js and use the browser's native APIs. Do not add runtime dependencies or a build step.
- Prefer small, cohesive functions; do not create abstractions for hypothetical requirements.
- Keep unrelated formatting and behavior out of the diff.
- Retain error handling at real browser boundaries. Do not hide failures.
- Add a regression test for bug fixes; test observable outcomes rather than calls to mocks.
- Run the checks below before and after refactoring. Report failed or unrun checks explicitly.
- Keep commits focused; do not claim that a deployment or browser test succeeded without evidence.

## Checks

Node.js 22 or later:

```sh
node --check config.js
node --check script.js
node --test tests/countdown.test.cjs
```

Repeat the test command with TZ=Asia/Tokyo, TZ=UTC and TZ=America/Los_Angeles when touching time logic. For browser changes, check rendering, reload, completion and fullscreen in a real browser. No linter or type checker is configured.

## References

Project-specific rules informed by:
- https://github.com/multica-ai/andrej-karpathy-skills
- https://github.com/LeonardNJU/code-humanizer
- https://github.com/dkneeland/agentic-guardrails
- https://github.com/manutej/craft
- https://github.com/cskwork/coding-agent-rules
