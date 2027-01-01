## Summary

<!-- What does this change and why? -->

Closes #

## Type of change

- [ ] Bug fix
- [ ] New feature / enhancement
- [ ] Refactor / tooling
- [ ] Documentation
- [ ] Release / version bump

## How has this been tested?

<!--
List the checks you ran. Browser/smoke tests are not configured in this repo;
use the Deno tasks below and describe any manual verification.
-->

- [ ] `deno task check`
- [ ] `deno task build`
- [ ] `deno task validate-scene path/to/scene.json` (if scene files changed)
- [ ] `deno task tauri dev` / `deno task tauri build` (if Tauri changed)

## Checklist

- [ ] Changes are focused and consistent with the surrounding code.
- [ ] Geometry is in world units; screen styles (stroke width, font size,
      opacity) remain unitless/CSS pixels.
- [ ] `README.md` / `AGENTS.md` updated if behaviour, commands, file formats or
      invariants changed.
- [ ] Serialization/validation/migration updated for any new persisted scene
      state or format change.
- [ ] UI screenshots or recordings are attached for user-facing changes.
- [ ] I agree my contributions are licensed under the project's
      [MIT License](../LICENSE).
