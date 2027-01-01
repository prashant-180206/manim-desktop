# Changelog

All notable changes to web-manim are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [0.10.0] - 2027-01-01

First public open-source release.

### Added

- **2D Scene Studio** at `/` and `/scene` with a framework-independent Canvas
  2D engine: canvas click and modifier-click selection, undo/redo, scene
  save/open, timeline playback and console output.
- **Mobjects**: `Circle`, `Point`, `Line`, `DottedLine`, `ArrowVector`,
  `RegularPolygon`, `Polygon`, `Plane`, `PolarPlane`, `Text`, `LatexText`,
  `ParametricPath`, `ParametricShape`, `PolarShape` and `Group`.
- **Editor panels**: Scene palette, Property Inspector with unit hints, Layers
  panel with drag-and-drop z-ordering and grouping, Animations, Trackers,
  Tracker Links, Timeline and Scene properties.
- **Animations**: `FadeIn`, `FadeOut`, `MoveTo` and tracker-targeted `TrackerTo`
  on a shared timeline.
- **Trackers**: numeric and vector (`x`/`y`) trackers, property bindings,
  tracker-to-tracker expressions and cycle detection.
- **3D Studio** at `/scene3d` with a three.js engine: cube, sphere, cylinder,
  cone, prism, torus, arrow, line, dot and parametric surface primitives,
  raycast selection, Scene/Inspector/Camera panels, undo/redo and camera
  animations (`ThetaTo`, `PhiTo`, `OrbitTo`).
- **Scene file formats**: `manim-web-scene` v3 for 2D scenes (with automatic
  migration from v1/v2) and `manim-web-scene3d` v1 for 3D scenes.
- **Desktop app** shell via Tauri 2.
- **Open-source project files**: MIT `LICENSE`, `CONTRIBUTING.md`,
  `CODE_OF_CONDUCT.md`, `SECURITY.md`, issue/PR templates, CI and release
  workflows, Dependabot configuration and `AGENTS.md` developer guide.

### Changed

- Scene group children are stored in parent-relative coordinates in
  `manim-web-scene` v3.
- Project tooling uses Deno tasks (`deno task check`, `deno task build`,
  `deno task dev`, `deno task tauri`).

[0.10.0]: https://github.com/prashant-180206/manim-web/releases/tag/v0.10.0
