# 3D scene notes

The 3D editor uses a separate file format: `manim-web-scene3d` v1 in
`src/manim3d/serialization/scene3dSerializer.ts`. Never add 3D fields to the
2D v3 document.

## Camera controls

`Camera3D` owns polar orbit angles:

- `theta` — azimuth in degrees from +Z toward +X; default `0`.
- `phi` — polar angle in degrees from +Y; default `90`. `0`/`180` are clamped
  to `1`/`179` to keep the up vector stable.
- `target` — focus point in world units; default `{ x: 0, y: 0, z: 0 }`.
- `fov` — vertical field of view in degrees; default `45`.
- One world unit spans `PIXELS_PER_UNIT` (50) CSS px at the focus plane.

Serialized camera:

```json
"camera": {
  "fov": 45,
  "target": { "x": 0, "y": 0, "z": 0 },
  "theta": 0,
  "phi": 90
}
```

`theta` and `phi` are optional on older v1 files and default to `0` / `90`.

## Camera animations

The camera is a real animation target, so camera animations share the 3D
timeline and serialize with the scene.

| Name | Target | Required params |
| --- | --- | --- |
| `FadeIn`, `FadeOut`, `MoveTo`, `Rotate`, `Scale` | mobject | as in `Animation3DRegistry` |
| `ThetaTo` | camera | `theta: number` |
| `PhiTo` | camera | `phi: number` |
| `OrbitTo` | camera | `theta: number`, `phi: number` |

Camera animations use:

```json
{
  "targetId": "camera-3d",
  "targetType": "camera3d",
  "name": "OrbitTo",
  "start": 0,
  "duration": 3,
  "easing": "easeInOut",
  "params": {
    "theta": { "type": "number", "value": 180 },
    "phi": { "type": "number", "value": 45 }
  }
}
```

- `camera-3d` is the stable id of the single 3D camera; do not invent another.
- `targetType` is `"camera3d"` for these three animations and `"mobject3d"`
  for object animations. Older files omit it and infer `"mobject3d"`.
- The animation captures the camera's **current** angle at creation. Restore
  applies the document camera state before rebuilding the timeline.
- Theta interpolates linearly from start to target; use `180`/`-180` for a full
  sweep, or `360` to spin past one full turn.
- The Camera panel exposes compact add/play/pause/stop controls. There is no
  dedicated 3D timeline panel yet.

## 3D limits

3D scenes are flat root lists. There is no grouping, trackers, property
binding, OrbitControls drag/pan/zoom, marquee selection or transform gizmo.
Inspector edits call `mobject.sync()`; scene-file restoration does this for
you.
