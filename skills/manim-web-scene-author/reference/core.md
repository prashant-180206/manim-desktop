# Core API map for scene authors

This is a compact map of the classes and enums an agent needs. The source of
truth is `src/manim/`; follow imports there when in doubt.

## Classes and registries

| File | Class / enum | What it owns |
| --- | --- | --- |
| `src/manim/scene.ts` | `Scene` | One canvas, render loop, camera, tree, selection, animations, trackers |
| `src/manim/camera.ts` | `Camera` | Only world↔pixel conversion; origin at viewport centre, +y up |
| `src/manim/mobject/helpers/mobjectName.ts` | `MobjectName` | Stable serialized `kind` strings |
| `src/manim/mobject/helpers/mobjectregistry.ts` | `MobjectRegistry.makeMobject(name, id)` | Constructs a mobject by kind |
| `src/manim/mobject/helpers/mobjectmanager.ts` | `MobjectManager` | Tree mutation, ids, add/delete/restore, z-order |
| `src/manim/animation/animationName.ts` | `AnimationName` | Stable serialized animation names |
| `src/manim/animation/animationProvider.ts` | `AnimationProvider` | Generates runtime animation ids (`<owner>-<Name>-<n>`) |
| `src/manim/animation/animationRegistry.ts` | `AnimationRegistry` | FadeIn / FadeOut / MoveTo factories |
| `src/manim/tracker/tracker.ts` | `Tracker` | Scalar value, vector parent/children, `set`, `setVector` |
| `src/manim/tracker/trackerSystem.ts` | `TrackerSystem` | Tracker registry, bindings, expression rules |
| `src/manim/tracker/trackerAnimationRegistry.ts` | `TrackerAnimationRegistry` | `TrackerTo` factory |
| `src/manim/tracker/trackerconnectorNames.ts` | `TrackerConnectionName` | Bindable property names |
| `src/manim/serialization/sceneSerializer.ts` | `serializeScene`, `parseSceneDocument`, `applyScene` | Format v3 validation and restore |
| `src/manim/utils/value.ts` | `Value`, `Values`, `ValueType` | Typed property values |
| `src/manim/utils/easing.ts` | `Easing` | Easing keys stored in animation JSON |

## `MobjectName` values

`Circle`, `Point`, `Line`, `DottedLine`, `ArrowVector`, `RegularPolygon`,
`Polygon`, `Plane`, `PolarPlane`, `Text`, `ParametricPath`, `ParametricShape`,
`PolarShape`, `LatexText`, `Group`.

The skill deliberately limits agents to `Circle`, `Point`, `Line`,
`ArrowVector`, `Text`, `RegularPolygon` and `Group`.

## Base properties on every mobject

| Property | Value type | Units |
| --- | --- | --- |
| `opacity` | `number` | unitless, 0–1 |
| `position` | `vector` `{x,y}` | world units, relative to parent |
| `scale` | `vector` `{x,y}` | unitless |

## Extra properties for the supported kinds

| Kind | Additional properties |
| --- | --- |
| `Circle` | `radius` (number), `color`, `strokeColor`, `strokeWidth` |
| `Point` | `radius`, `showLabel` (boolean), `labelAsPosition` (boolean), `labelOffset` (vector), `labelColor`, `fontSize`, `color`, `strokeColor`, `strokeWidth` |
| `Line` | `start` (vector), `end` (vector), `color`, `strokeWidth` |
| `ArrowVector` | `start`, `end`, `headLength`, `headWidth`, `color`, `strokeWidth` |
| `Text` | `text` (string), `fontSize`, `fontFamily`, `color`, `strokeColor`, `strokeWidth` |
| `RegularPolygon` | `width`, `height`, `sides` (number), `color`, `strokeColor`, `strokeWidth` |

## `AnimationName` values and params

| Name | Target | Required params | Notes |
| --- | --- | --- | --- |
| `FadeIn` | mobject | — | opacity 0 → authored opacity |
| `FadeOut` | mobject | — | authored opacity → 0 |
| `MoveTo` | mobject | `position: vector` | interpolates world-space position |
| `TrackerTo` | tracker | `value: number \| vector` | must match tracker kind |
| `Scale` | mobject | `scale: vector` | enum only; no factory registered |
| `Rotate` | mobject | `rotation: vector` | enum only; no factory registered |
| `Transform` | mobject | — | enum only; no factory registered |

Use `targetType: "mobject"` for the first three and `targetType: "tracker"`
for `TrackerTo`. Omitting `targetType` on older v3 files infers `"mobject"`.

## Bindable properties (`TrackerConnectionName`)

Base: `opacity`, `position`, `scale`.

By kind:

- `Circle`: `radius`
- `Point`: `radius`, `labelOffset`
- `Line`: `start`, `end`
- `ArrowVector`: `start`, `end`, `headLength`, `headWidth`
- `RegularPolygon`: `width`, `height`, `sides`

Numeric connectors accept a scalar tracker; `position`, `scale`, `start`,
`end` and `labelOffset` accept a vector tracker. A numeric tracker bound to a
vector property feeds both axes. Vector trackers cannot bind numeric
properties.

## Easing keys

`linear`, `easeIn`, `easeOut`, `easeInOut`, `backOut`, `bounceOut`.

## Value types in JSON

`number`, `string`, `boolean`, `color`, `vector`, `vectorArray`, `range`,
`easing`. A serialized value is `{ "type": "number", "value": 1 }`.
