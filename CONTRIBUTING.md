# Contributing to web-manim

Thanks for your interest in improving web-manim! Contributions of all kinds are
welcome: bug reports, feature ideas, documentation fixes, UI polish regressions
and engine work. This guide covers how to set up the project, the conventions
to follow and how to submit changes.

## Getting started

### Prerequisites

- [Deno](https://deno.com/) (the project uses Deno tasks; no separate
  Node/pnpm install is required)
- For the desktop app only: the Rust toolchain and the
  [Tauri 2 platform dependencies](https://v2.tauri.app/start/prerequisites/)

### Fork and clone

1. Fork the repository on GitHub.
2. Clone your fork and keep `upstream` pointing at the main repository:

   ```bash
   git clone https://github.com/<your-username>/manim-web.git
   cd manim-web
   git remote add upstream https://github.com/prashant-180206/manim-web.git
   ```

3. Create a topic branch from `main`:

   ```bash
   git checkout -b fix/short-description
   ```

### Run and verify

```bash
deno task dev                                  # http://localhost:1420
deno task check                                # type-check only
deno task build                                # type-check and production build
deno task validate-scene path/to/scene.json    # validate a scene file
```

There are no browser or smoke tests configured yet, so run at least
`deno task check` and `deno task build` before opening a pull request. The
production build emits a chunk-size warning; that is expected. If you touch
Tauri code, also verify `deno task tauri dev` / `deno task tauri build`.

The local development environment on WSL with Windows Deno is described in
[`AGENTS.md`](./AGENTS.md#local-environment-this-checkout).

## Project layout

- `src/manim/` — framework-independent Canvas 2D engine (scene, camera,
  mobjects, animations, trackers, serialization, UI adapters).
- `src/manim3d/` — three.js 3D engine with its own scene format.
- `src/components/editor/` and `src/components/editor3d/` — React editor shells
  and panels.
- `src/context/` — the single `Scene` and `Scene3D` providers.
- `src-tauri/` — desktop shell.
- [`README.md`](./README.md) — user-facing feature and architecture overview.
- [`AGENTS.md`](./AGENTS.md) — invariants, file map and change recipes. Read the
  relevant sections before making changes to the engine or editor.

## Coding conventions

- Follow the existing structure, naming and patterns around your change.
  Historical filename spellings such as `mobect.ts`, `proprertytypes.ts` and
  `MobjectTree.ts` are intentional; do not rename them casually.
- Keep the engines framework-agnostic; React code belongs in `src/components/`
  and `src/context/`.
- Geometry and positions are in **world units**; stroke widths, font sizes and
  opacity are screen styles. New properties must declare which group they
  belong to and show a unit hint in the Inspector.
- Colors must use `Values.color(...)` / `ValueType.color`, never
  `Values.string(...)`.
- Z-order is the scene tree order. Do not add a separate `zIndex` property.
- Editor panels mutate the engine directly and call `refresh()`; 3D Inspector
  edits must call `mobject.sync()`.
- Use shadcn/ui primitives and semantic design tokens (for example
  `bg-background`, `text-muted-foreground`, `border-border`) rather than raw
  palette classes.
- When adding or changing persisted scene state, update validation, restore,
  serialization and the migration path. Bump the format version for
  incompatible changes.
- Keep the 2D (`manim-web-scene` v3) and 3D (`manim-web-scene3d` v1) formats
  separate.

## Submitting changes

1. Keep pull requests focused on one problem and avoid unrelated formatting or
   refactoring churn.
2. Update `README.md` and/or `AGENTS.md` when behaviour, commands, file formats
   or invariants change.
3. Make sure `deno task check` and `deno task build` pass.
4. Write clear commit messages and mention the motivation in the PR description.
5. Link related issues (for example `Closes #123`). For UI changes, include a
   screenshot or short recording.
6. Rebase on the latest `main` and resolve conflicts before requesting review.

By submitting a pull request, you agree that your contributions are licensed
under the project's [MIT License](./LICENSE). Only contribute code, assets or
content you have the right to license this way. You do not need to sign a CLA.

## Reporting bugs and requesting features

Open a GitHub issue with:

- Steps to reproduce, expected behaviour and actual behaviour
- Browser/OS and whether you used the web or desktop (Tauri) app
- A minimal scene JSON file when the issue involves a specific scene
- Console errors or screenshots if available

Please do not report security vulnerabilities in public issues; use GitHub's
private vulnerability reporting / security advisory feature on the repository
instead.

## Code of conduct

Be respectful, constructive and inclusive. Harassment or discriminatory
behaviour is not tolerated. All participants are expected to follow the project
[Code of Conduct](./.github/CODE_OF_CONDUCT.md).

## Security

Please report security vulnerabilities privately as described in
[SECURITY.md](./.github/SECURITY.md); do not open a public issue.

## Releases

Releases are tagged `vMAJOR.MINOR.PATCH` and documented in
[CHANGELOG.md](./CHANGELOG.md). Pushing a `v*` tag triggers the release workflow.
Maintainers should bump the version in `package.json`,
`src-tauri/tauri.conf.json`, `src-tauri/Cargo.toml` and `src-tauri/Cargo.lock`
before tagging.

## License

web-manim is released under the [MIT License](./LICENSE).
