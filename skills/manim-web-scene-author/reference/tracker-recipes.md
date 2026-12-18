# Tracker recipes

Most requests are one of these patterns. Prefer the simplest one that works.

## 1. Grow / shrink / fade one property

Use a scalar tracker and one binding.

```json
"trackers": [
  { "id": "tracker-1", "name": "t", "value": 0.2, "kind": "number" }
],
"bindings": [
  {
    "trackerId": "tracker-1",
    "mobjectId": "circle-1",
    "property": "radius",
    "expression": "t"
  }
],
"animations": [
  {
    "targetId": "tracker-1",
    "targetType": "tracker",
    "name": "TrackerTo",
    "start": 0,
    "duration": 1.5,
    "easing": "easeInOut",
    "params": { "value": { "type": "number", "value": 1.2 } }
  }
]
```

Keep the mobject's authored property equal to the tracker's **starting** value
so frame 0 is stable.

## 2. Move a mobject

Use a vector tracker bound to `position`, with two component ids. Only the
parent appears in `trackers`; the component ids are reserved for restore.

```json
"trackers": [
  {
    "id": "tracker-1",
    "name": "pos",
    "value": 0,
    "kind": "vector",
    "components": {
      "x": { "id": "tracker-2", "value": -2 },
      "y": { "id": "tracker-3", "value": 0 }
    }
  }
],
"bindings": [
  {
    "trackerId": "tracker-1",
    "mobjectId": "line-1",
    "property": "position",
    "expression": "pos.x",
    "yExpression": "pos.y"
  }
],
"animations": [
  {
    "targetId": "tracker-1",
    "targetType": "tracker",
    "name": "TrackerTo",
    "start": 0,
    "duration": 2,
    "easing": "easeInOut",
    "params": {
      "value": { "type": "vector", "value": { "x": 2, "y": 1 } }
    }
  }
]
```

A numeric tracker bound to a vector property writes the same value to both
axes. A vector tracker cannot bind `opacity`, `radius`, `width`, etc.

## 3. Derived motion with expression rules

Use `trackerConnections` to make one tracker follow another. The alias comes
from the sanitised tracker name; duplicates get `_2`, `_3`, … suffixes.

```json
"trackerConnections": [
  {
    "target": "tracker-2",
    "targetComponent": "y",
    "expression": "y = t * t",
    "sources": ["tracker-1"],
    "variables": { "t": "tracker-1" }
  }
]
```

- Target the **parent** tracker and choose `.x`, `.y`, or `null` for the whole
  vector. Component ids are never link endpoints.
- Bare vector references are resolved per axis for vector targets; a bare
  vector in a numeric expression is rejected.
- The optional left-hand assignment (`y = ...`) is stripped on load. The
  `variables` map makes restore independent of tracker names.
- Deleting any involved tracker/component removes the rule in the editor.

## 4. Sequential animations

Set `start` to the cumulative time. `duration` is the length of that step.

```json
"animations": [
  { "targetId": "circle-1", "targetType": "mobject", "name": "FadeIn", "start": 0, "duration": 0.8, "easing": "easeOut", "params": {} },
  { "targetId": "tracker-1", "targetType": "tracker", "name": "TrackerTo", "start": 0.8, "duration": 1.5, "easing": "easeInOut", "params": { "value": { "type": "number", "value": 1.2 } } }
]
```

`timeline.currentTime` is the saved playhead; leave it at `0` for a new scene.

## Common mistakes

- Binding to a component id instead of the parent tracker id.
- Using `Values.string` / `type: "string"` for a colour.
- Forgetting `yExpression` for a vector binding; it defaults to `expression`.
- Animating `Scale` / `Rotate` / `Transform` — those names have no factory.
- Writing world positions in pixels. `1 unit = 50 CSS px`.
- Adding a separate z-index property instead of relying on array order.
