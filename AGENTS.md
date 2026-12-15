# Minewave project defaults

Apply these defaults in every session throughout this repository unless the user overrides them. Read the relevant installed skills' `SKILL.md` files before applying them. Prefer exact skill names when available.

- `/taste` — Use `design-taste-frontend` for website design and frontend implementation.
- `/reframe` — Use [reframe](.agents/skills/reframe/SKILL.md) to clarify the problem and refine project descriptions with precise terminology.
- `/sharpen` — Use [sharpen](.agents/skills/sharpen/SKILL.md) to refine prompts with specific methods and verifiable outcomes while preserving scope.
- `/ponytail` — Use `ponytail` in full mode for coding and review. Choose the simplest correct solution and verify it.
- `/caveman` — Use `caveman` in full mode for chat replies. Keep website copy, documentation, and code comments in natural prose.

Use both [pstack](https://github.com/cursor/plugins/tree/main/pstack/skills) skills by default when planning work. For implementation requests, apply their guidance internally and continue through verification. When explicitly invoked, deliver the requested skill's full output.
