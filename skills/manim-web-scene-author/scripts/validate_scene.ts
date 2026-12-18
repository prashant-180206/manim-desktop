/**
 * Scene-file checker for the manim-web-scene-author skill.
 *
 * Usage:
 *   deno run -A skills/manim-web-scene-author/scripts/validate_scene.ts scene.json
 *
 * This is a lightweight structural check, not a replacement for the engine's
 * `parseSceneDocument` / `parseScene3DDocument`. It is intentionally Deno-only
 * and has no dependencies so an agent can run it from WSL.
 */

const VALUE_TYPES = new Set([
  "number",
  "string",
  "boolean",
  "color",
  "vector",
  "vectorArray",
  "range",
  "easing",
]);

const EASINGS = new Set([
  "linear",
  "easeIn",
  "easeOut",
  "easeInOut",
  "backOut",
  "bounceOut",
]);

const MOBECT_KINDS = new Set([
  "Circle",
  "Point",
  "Line",
  "DottedLine",
  "ArrowVector",
  "RegularPolygon",
  "Polygon",
  "Plane",
  "PolarPlane",
  "Text",
  "ParametricPath",
  "ParametricShape",
  "PolarShape",
  "LatexText",
  "Group",
]);

const BASIC_MOBECT_KINDS = new Set([
  "Circle",
  "Point",
  "Line",
  "ArrowVector",
  "Text",
  "RegularPolygon",
  "Group",
]);

const ANIMATION_NAMES = new Set([
  "FadeIn",
  "FadeOut",
  "MoveTo",
  "TrackerTo",
  "Scale",
  "Rotate",
  "Transform",
]);

const BASIC_ANIMATIONS = new Set(["FadeIn", "FadeOut", "MoveTo", "TrackerTo"]);

const CONNECTORS = new Set([
  "opacity",
  "position",
  "scale",
  "start",
  "end",
  "dashLength",
  "gapLength",
  "headLength",
  "headWidth",
  "radius",
  "width",
  "height",
  "sides",
  "gridStep",
  "labelStep",
  "radialStep",
  "angleStep",
  "tMin",
  "tMax",
  "xMin",
  "xMax",
  "yMin",
  "yMax",
  "thetaMin",
  "thetaMax",
  "labelOffset",
]);

const VECTOR_CONNECTORS = new Set([
  "position",
  "scale",
  "start",
  "end",
  "labelOffset",
]);

const CONNECTORS_BY_KIND: Record<string, Set<string>> = {
  Circle: new Set(["radius"]),
  Point: new Set(["radius", "labelOffset"]),
  Line: new Set(["start", "end"]),
  DottedLine: new Set(["start", "end", "dashLength", "gapLength"]),
  ArrowVector: new Set(["start", "end", "headLength", "headWidth"]),
  RegularPolygon: new Set(["width", "height", "sides"]),
  Plane: new Set(["width", "height", "gridStep", "labelStep"]),
  PolarPlane: new Set(["radius", "radialStep", "angleStep"]),
  ParametricPath: new Set(["tMin", "tMax"]),
  ParametricShape: new Set(["xMin", "xMax", "yMin", "yMax"]),
  PolarShape: new Set(["thetaMin", "thetaMax"]),
  Polygon: new Set(),
  Text: new Set(),
  LatexText: new Set(),
  Group: new Set(),
};

const MOBECT3D_KINDS = new Set([
  "Cube",
  "Sphere",
  "Cylinder",
  "Cone",
  "Box",
  "Torus",
  "Arrow",
  "Line",
  "Dot",
  "Surface",
]);

const ANIMATION3D_NAMES = new Set([
  "FadeIn",
  "FadeOut",
  "MoveTo",
  "Rotate",
  "Scale",
  "ThetaTo",
  "PhiTo",
  "OrbitTo",
]);

const CAMERA3D_ANIMATIONS = new Set(["ThetaTo", "PhiTo", "OrbitTo"]);

const errors: string[] = [];
const warnings: string[] = [];

function fail(path: string, message: string): void {
  errors.push(`${path}: ${message}`);
}

function warn(path: string, message: string): void {
  warnings.push(`${path}: ${message}`);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function record(value: unknown, path: string): Record<string, unknown> | null {
  if (!isRecord(value)) {
    fail(path, "must be an object");
    return null;
  }
  return value;
}

function string(value: unknown, path: string, nonEmpty = false): string | null {
  if (typeof value !== "string") {
    fail(path, "must be a string");
    return null;
  }
  if (nonEmpty && value.trim() === "") {
    fail(path, "must not be empty");
    return null;
  }
  return value;
}

function number(
  value: unknown,
  path: string,
  options: { min?: number; positive?: boolean } = {},
): number | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    fail(path, "must be a finite number");
    return null;
  }
  if (options.positive && value <= 0) {
    fail(path, "must be positive");
    return null;
  }
  if (options.min !== undefined && value < options.min) {
    fail(path, `must be >= ${options.min}`);
    return null;
  }
  return value;
}

function boolean(value: unknown, path: string): boolean {
  if (typeof value !== "boolean") fail(path, "must be a boolean");
  return value === true;
}

function array(value: unknown, path: string): unknown[] {
  if (!Array.isArray(value)) {
    fail(path, "must be an array");
    return [];
  }
  return value;
}

function vector2(value: unknown, path: string): boolean {
  const v = record(value, path);
  if (!v) return false;
  number(v.x, `${path}.x`);
  number(v.y, `${path}.y`);
  return true;
}

function vector3(value: unknown, path: string): boolean {
  const v = record(value, path);
  if (!v) return false;
  number(v.x, `${path}.x`);
  number(v.y, `${path}.y`);
  number(v.z, `${path}.z`);
  return true;
}

function serializedValue(
  value: unknown,
  path: string,
): { type: string; value: unknown } | null {
  const v = record(value, path);
  if (!v) return null;

  const type = string(v.type, `${path}.type`);
  if (!type) return null;
  if (!VALUE_TYPES.has(type)) {
    fail(`${path}.type`, `unknown value type '${type}'`);
    return null;
  }

  switch (type) {
    case "number":
      number(v.value, `${path}.value`);
      break;
    case "string":
    case "color":
    case "easing":
      string(v.value, `${path}.value`);
      if (type === "easing" && typeof v.value === "string" && !EASINGS.has(v.value)) {
        fail(`${path}.value`, `unknown easing '${v.value}'`);
      }
      break;
    case "boolean":
      boolean(v.value, `${path}.value`);
      break;
    case "vector":
      vector2(v.value, `${path}.value`);
      break;
    case "vectorArray":
      for (const [i, entry] of array(v.value, `${path}.value`).entries()) {
        vector2(entry, `${path}.value[${i}]`);
      }
      break;
    case "range": {
      const r = record(v.value, `${path}.value`);
      if (r) {
        number(r.min, `${path}.value.min`);
        number(r.max, `${path}.value.max`);
      }
      break;
    }
  }

  return { type, value: v.value };
}

function commonHeader(doc: Record<string, unknown>, format: string): void {
  if (doc.format !== format) {
    fail("format", `expected '${format}', got '${String(doc.format)}'`);
  }
  string(doc.name, "name", true);
  string(doc.savedAt, "savedAt");
  number(doc.width, "width", { positive: true });
  number(doc.height, "height", { positive: true });
}

function validate2D(doc: Record<string, unknown>): void {
  commonHeader(doc, "manim-web-scene");
  if (doc.version !== 3) fail("version", "expected 3");

  if (doc.sceneProperties !== undefined) {
    const props = record(doc.sceneProperties, "sceneProperties");
    if (props) {
      for (const key of [
        "backgroundColor",
        "backgroundOpacity",
        "aspectRatio",
      ] as const) {
        if (props[key] !== undefined) serializedValue(props[key], `sceneProperties.${key}`);
      }
    }
  }

  const mobjectIds = new Set<string>();
  const mobjects = array(doc.mobjects, "mobjects");

  const validateMobject = (value: unknown, path: string, depth: number): void => {
    if (depth > 20) {
      fail(path, "tree is too deep");
      return;
    }
    const m = record(value, path);
    if (!m) return;

    const id = string(m.id, `${path}.id`, true);
    if (id) {
      if (mobjectIds.has(id)) fail(`${path}.id`, `duplicate mobject id '${id}'`);
      mobjectIds.add(id);
    }

    const kind = string(m.kind, `${path}.kind`);
    if (kind) {
      if (!MOBECT_KINDS.has(kind)) fail(`${path}.kind`, `unknown kind '${kind}'`);
      else if (!BASIC_MOBECT_KINDS.has(kind)) {
        warn(`${path}.kind`, `'${kind}' is outside the basic skill subset`);
      }
    }
    string(m.name, `${path}.name`, true);
    boolean(m.visible, `${path}.visible`);
    boolean(m.locked, `${path}.locked`);

    const properties = record(m.properties, `${path}.properties`);
    if (properties) {
      for (const key of ["opacity", "position", "scale"] as const) {
        if (!(key in properties)) fail(`${path}.properties`, `missing base property '${key}'`);
      }
      for (const [key, val] of Object.entries(properties)) {
        serializedValue(val, `${path}.properties.${key}`);
      }
    }

    const children = array(m.children, `${path}.children`);
    if (kind !== "Group" && children.length > 0) {
      fail(`${path}.children`, "only Group can have children");
    }
    children.forEach((child, i) => validateMobject(child, `${path}.children[${i}]`, depth + 1));
  };

  mobjects.forEach((m, i) => validateMobject(m, `mobjects[${i}]`, 0));

  const trackerIds = new Set<string>();
  const componentIds = new Set<string>();
  const trackerKinds = new Map<string, string>();

  for (const [i, raw] of array(doc.trackers, "trackers").entries()) {
    const path = `trackers[${i}]`;
    const t = record(raw, path);
    if (!t) continue;

    const id = string(t.id, `${path}.id`, true);
    if (id) {
      if (trackerIds.has(id) || componentIds.has(id)) {
        fail(`${path}.id`, `duplicate tracker id '${id}'`);
      }
      trackerIds.add(id);
    }
    string(t.name, `${path}.name`, true);
    number(t.value, `${path}.value`);

    const kind = typeof t.kind === "string" ? t.kind : "number";
    if (kind !== "number" && kind !== "vector") {
      fail(`${path}.kind`, "must be 'number' or 'vector'");
      continue;
    }
    if (id) trackerKinds.set(id, kind);

    if (kind === "number") {
      if (t.components !== undefined) {
        fail(`${path}.components`, "only vector trackers have components");
      }
      continue;
    }

    const components = record(t.components, `${path}.components`);
    if (!components) continue;
    for (const axis of ["x", "y"] as const) {
      const c = record(components[axis], `${path}.components.${axis}`);
      if (!c) continue;
      const cid = string(c.id, `${path}.components.${axis}.id`, true);
      if (cid) {
        if (trackerIds.has(cid) || componentIds.has(cid)) {
          fail(`${path}.components.${axis}.id`, `duplicate tracker id '${cid}'`);
        }
        componentIds.add(cid);
      }
      number(c.value, `${path}.components.${axis}.value`);
    }
  }

  for (const [i, raw] of array(doc.animations, "animations").entries()) {
    const path = `animations[${i}]`;
    const a = record(raw, path);
    if (!a) continue;

    const name = string(a.name, `${path}.name`);
    if (name && !ANIMATION_NAMES.has(name)) {
      fail(`${path}.name`, `unknown animation '${name}'`);
    }
    if (name && !BASIC_ANIMATIONS.has(name)) {
      warn(`${path}.name`, `'${name}' is enum-only or outside the basic subset`);
    }

    const targetId = string(a.targetId, `${path}.targetId`, true);
    const declared = a.targetType;
    if (declared !== undefined && declared !== "mobject" && declared !== "tracker") {
      fail(`${path}.targetType`, "must be 'mobject' or 'tracker'");
    }
    const targetType = declared === undefined
      ? (mobjectIds.has(targetId ?? "") ? "mobject" : "tracker")
      : declared;

    if (targetId) {
      if (targetType === "mobject" && !mobjectIds.has(targetId)) {
        fail(`${path}.targetId`, `unknown mobject '${targetId}'`);
      }
      if (targetType === "tracker" && !trackerIds.has(targetId)) {
        fail(`${path}.targetId`, `unknown tracker '${targetId}' (components cannot be targets)`);
      }
    }

    number(a.start, `${path}.start`, { min: 0 });
    number(a.duration, `${path}.duration`, { positive: true });
    const easing = string(a.easing, `${path}.easing`);
    if (easing && !EASINGS.has(easing)) fail(`${path}.easing`, `unknown easing '${easing}'`);

    const params = record(a.params, `${path}.params`);
    if (!params) continue;
    for (const [key, val] of Object.entries(params)) {
      serializedValue(val, `${path}.params.${key}`);
    }

    if (name === "MoveTo") {
      const pos = serializedValue(params.position, `${path}.params.position`);
      if (pos && pos.type !== "vector") fail(`${path}.params.position`, "MoveTo requires a vector");
    }
    if (name === "TrackerTo" && targetType === "tracker" && targetId) {
      const value = serializedValue(params.value, `${path}.params.value`);
      const kind = trackerKinds.get(targetId);
      if (value && kind && value.type !== kind) {
        fail(`${path}.params.value`, `${kind} tracker requires a ${kind} value`);
      }
    }
  }

  const bindingKinds = new Map<string, string>();

  for (const [i, raw] of array(doc.bindings, "bindings").entries()) {
    const path = `bindings[${i}]`;
    const b = record(raw, path);
    if (!b) continue;

    const trackerId = string(b.trackerId, `${path}.trackerId`, true);
    const mobjectId = string(b.mobjectId, `${path}.mobjectId`, true);
    const property = string(b.property, `${path}.property`, true);
    string(b.expression, `${path}.expression`);
    if (b.yExpression !== undefined) string(b.yExpression, `${path}.yExpression`);

    if (trackerId && !trackerIds.has(trackerId)) fail(`${path}.trackerId`, `unknown tracker '${trackerId}'`);
    if (mobjectId && !mobjectIds.has(mobjectId)) fail(`${path}.mobjectId`, `unknown mobject '${mobjectId}'`);
    if (property && !CONNECTORS.has(property)) fail(`${path}.property`, `unknown connector '${property}'`);

    const trackerKind = trackerId ? trackerKinds.get(trackerId) : undefined;
    if (property && VECTOR_CONNECTORS.has(property)) {
      bindingKinds.set(path, "vector");
    } else {
      bindingKinds.set(path, "number");
    }
    if (trackerKind === "vector" && bindingKinds.get(path) === "number") {
      fail(path, "a vector tracker cannot bind a numeric property");
    }
  }

  for (const [i, raw] of array(doc.trackerConnections, "trackerConnections").entries()) {
    const path = `trackerConnections[${i}]`;
    const c = record(raw, path);
    if (!c) continue;

    if (c.from !== undefined) {
      const from = string(c.from, `${path}.from`, true);
      if (from && !trackerIds.has(from)) fail(`${path}.from`, `unknown tracker '${from}'`);
    }
    const target = string(c.target, `${path}.target`, true);
    if (target && !trackerIds.has(target)) fail(`${path}.target`, `unknown tracker '${target}'`);
    if (c.targetComponent !== undefined && c.targetComponent !== null) {
      const component = string(c.targetComponent, `${path}.targetComponent`);
      if (component !== "x" && component !== "y") {
        fail(`${path}.targetComponent`, "must be 'x', 'y' or null");
      }
    }
    string(c.expression, `${path}.expression`);

    if (c.sources !== undefined) {
      for (const [j, source] of array(c.sources, `${path}.sources`).entries()) {
        const id = string(source, `${path}.sources[${j}]`, true);
        if (id && !trackerIds.has(id) && !componentIds.has(id)) {
          fail(`${path}.sources[${j}]`, `unknown tracker '${id}'`);
        }
      }
    }
    if (c.variables !== undefined) {
      const variables = record(c.variables, `${path}.variables`);
      if (variables) {
        for (const [alias, id] of Object.entries(variables)) {
          string(id, `${path}.variables.${alias}`, true);
          if (typeof id === "string" && !trackerIds.has(id) && !componentIds.has(id)) {
            fail(`${path}.variables.${alias}`, `unknown tracker '${id}'`);
          }
        }
      }
    }
  }

  const timeline = record(doc.timeline, "timeline");
  if (timeline) number(timeline.currentTime, "timeline.currentTime", { min: 0 });
}

function validate3D(doc: Record<string, unknown>): void {
  commonHeader(doc, "manim-web-scene3d");
  if (doc.version !== 1) fail("version", "expected 1");

  const camera = record(doc.camera, "camera");
  if (camera) {
    number(camera.fov, "camera.fov", { positive: true });
    if (typeof camera.fov === "number" && camera.fov >= 180) {
      fail("camera.fov", "must be below 180 degrees");
    }
    vector3(camera.target, "camera.target");
    if (camera.theta !== undefined) number(camera.theta, "camera.theta");
    if (camera.phi !== undefined) {
      const phi = number(camera.phi, "camera.phi");
      if (phi !== null && (phi <= 0 || phi >= 180)) {
        fail("camera.phi", "must be between 0 and 180 degrees");
      }
    }
  }

  const ids = new Set<string>();
  for (const [i, raw] of array(doc.mobjects, "mobjects").entries()) {
    const path = `mobjects[${i}]`;
    const m = record(raw, path);
    if (!m) continue;
    const id = string(m.id, `${path}.id`, true);
    if (id) {
      if (ids.has(id)) fail(`${path}.id`, `duplicate mobject id '${id}'`);
      ids.add(id);
    }
    const kind = string(m.kind, `${path}.kind`);
    if (kind && !MOBECT3D_KINDS.has(kind)) fail(`${path}.kind`, `unknown kind '${kind}'`);
    string(m.name, `${path}.name`, true);
    boolean(m.visible, `${path}.visible`);
    boolean(m.locked, `${path}.locked`);
    const props = record(m.properties, `${path}.properties`);
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        serializedValue(val, `${path}.properties.${key}`);
      }
    }
    const children = array(m.children, `${path}.children`);
    if (children.length > 0) fail(`${path}.children`, "3D grouping is not supported");
  }

  for (const [i, raw] of array(doc.animations, "animations").entries()) {
    const path = `animations[${i}]`;
    const a = record(raw, path);
    if (!a) continue;

    const name = string(a.name, `${path}.name`);
    if (name && !ANIMATION3D_NAMES.has(name)) fail(`${path}.name`, `unknown 3D animation '${name}'`);

    const targetId = string(a.targetId, `${path}.targetId`, true);
    const declared = a.targetType;
    if (declared !== undefined && declared !== "mobject3d" && declared !== "camera3d") {
      fail(`${path}.targetType`, "must be 'mobject3d' or 'camera3d'");
    }
    const targetType = declared === undefined
      ? (ids.has(targetId ?? "") ? "mobject3d" : "camera3d")
      : declared;

    if (targetId) {
      if (targetType === "camera3d" && targetId !== "camera-3d") {
        fail(`${path}.targetId`, "camera animations must target 'camera-3d'");
      }
      if (targetType === "mobject3d" && !ids.has(targetId)) {
        fail(`${path}.targetId`, `unknown mobject '${targetId}'`);
      }
    }
    if (name) {
      const isCamera = CAMERA3D_ANIMATIONS.has(name);
      if (isCamera !== (targetType === "camera3d")) {
        fail(`${path}.name`, isCamera ? "camera-only animation" : "not a camera animation");
      }
    }

    number(a.start, `${path}.start`, { min: 0 });
    number(a.duration, `${path}.duration`, { positive: true });
    const easing = string(a.easing, `${path}.easing`);
    if (easing && !EASINGS.has(easing)) fail(`${path}.easing`, `unknown easing '${easing}'`);

    const params = record(a.params, `${path}.params`);
    if (!params) continue;
    for (const [key, val] of Object.entries(params)) {
      serializedValue(val, `${path}.params.${key}`);
    }
    if (name === "ThetaTo" || name === "PhiTo" || name === "OrbitTo") {
      const required = name === "ThetaTo" ? ["theta"] : name === "PhiTo" ? ["phi"] : ["theta", "phi"];
      for (const key of required) {
        const val = serializedValue(params[key], `${path}.params.${key}`);
        if (val && val.type !== "number") fail(`${path}.params.${key}`, `${name} requires a number`);
      }
    }
  }

  const timeline = record(doc.timeline, "timeline");
  if (timeline) number(timeline.currentTime, "timeline.currentTime", { min: 0 });
}

const file = Deno.args[0];
if (!file) {
  console.error("Usage: deno run -A validate_scene.ts <scene.json>");
  Deno.exit(2);
}

let input: unknown;
try {
  input = JSON.parse(await Deno.readTextFile(file));
} catch (error) {
  console.error(`Could not read '${file}': ${String(error)}`);
  Deno.exit(2);
}

if (!isRecord(input)) {
  console.error("Scene document must be a JSON object.");
  Deno.exit(1);
}

if (input.format === "manim-web-scene") validate2D(input);
else if (input.format === "manim-web-scene3d") validate3D(input);
else fail("format", `unsupported format '${String(input.format)}'`);

for (const warning of warnings) console.warn(`WARN  ${warning}`);
for (const error of errors) console.error(`ERROR ${error}`);

if (errors.length > 0) {
  console.error(`\nInvalid scene: ${errors.length} error(s).`);
  Deno.exit(1);
}

console.log(`OK    ${file} (${warnings.length} warning(s))`);
