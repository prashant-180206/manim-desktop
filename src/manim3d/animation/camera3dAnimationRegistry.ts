import { ValueType, type Value } from "@/manim/utils/value";
import type { Camera3D } from "../camera3d";
import { Animation3D } from "./animation3d";
import { Animation3DName } from "./animation3dName";

/*
|--------------------------------------------------------------------------
| camera3dAnimationRegistry.ts
|--------------------------------------------------------------------------
|
| Camera-only 3D animations. The camera implements `Animation3DTarget`, so
| these timeline items serialise alongside mobject animations and share the
| same playback clock. `setOrbit()` keeps phi away from the poles.
|
*/

function readNumber(
  input: Record<string, unknown>,
  key: string,
): number | null {
  const value = input[key] as Value<number> | undefined;

  if (!value || value.type() !== ValueType.number) return null;

  return value.get();
}

function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export class Camera3DAnimationRegistry {
  static registerBaseAnimations(camera: Camera3D): void {
    const provider = camera.animations;

    provider.register(Animation3DName.ThetaTo, {
      getAnimation: (target, input) => {
        const end = readNumber(input, "theta");

        if (end === null) {
          throw new Error("ThetaTo requires a 'theta' number parameter.");
        }

        const start = target.theta;
        const easing = input.easing.get();

        return new Animation3D(
          provider.getUniqueId(Animation3DName.ThetaTo),
          {
            target,
            duration: input.duration.get(),
            onUpdate: (progress) => {
              target.setOrbit(lerp(start, end, easing(progress)), target.phi);
            },
          },
          Animation3DName.ThetaTo,
        );
      },
      requiredParams: { theta: ValueType.number },
    });

    provider.register(Animation3DName.PhiTo, {
      getAnimation: (target, input) => {
        const end = readNumber(input, "phi");

        if (end === null) {
          throw new Error("PhiTo requires a 'phi' number parameter.");
        }

        const start = target.phi;
        const easing = input.easing.get();

        return new Animation3D(
          provider.getUniqueId(Animation3DName.PhiTo),
          {
            target,
            duration: input.duration.get(),
            onUpdate: (progress) => {
              target.setOrbit(target.theta, lerp(start, end, easing(progress)));
            },
          },
          Animation3DName.PhiTo,
        );
      },
      requiredParams: { phi: ValueType.number },
    });

    provider.register(Animation3DName.OrbitTo, {
      getAnimation: (target, input) => {
        const endTheta = readNumber(input, "theta");
        const endPhi = readNumber(input, "phi");

        if (endTheta === null || endPhi === null) {
          throw new Error(
            "OrbitTo requires both 'theta' and 'phi' number parameters.",
          );
        }

        const startTheta = target.theta;
        const startPhi = target.phi;
        const easing = input.easing.get();

        return new Animation3D(
          provider.getUniqueId(Animation3DName.OrbitTo),
          {
            target,
            duration: input.duration.get(),
            onUpdate: (progress) => {
              const eased = easing(progress);
              target.setOrbit(
                lerp(startTheta, endTheta, eased),
                lerp(startPhi, endPhi, eased),
              );
            },
          },
          Animation3DName.OrbitTo,
        );
      },
      requiredParams: {
        theta: ValueType.number,
        phi: ValueType.number,
      },
    });
  }
}
