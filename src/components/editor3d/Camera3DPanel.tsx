import { useState } from "react";
import {
  Camera as CameraIcon,
  Crosshair,
  Orbit,
  Pause,
  Play,
  Ruler,
  Square,
  Trash2,
} from "lucide-react";

import { Easing } from "@/manim/utils/easing";
import { PIXELS_PER_UNIT } from "@/manim/utils/units";
import { Values } from "@/manim/utils/value";
import { Animation3DName } from "@/manim3d/animation/animation3dName";
import type { Animation3DInput } from "@/manim3d/animation/animation3dProvider";
import { Animation3DUI } from "@/manim3d/UI/animation3dUI";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { CollapsibleSection } from "../editor/CollapsibleSection";
import { PanelHeader } from "../editor/editorPrimitives";
import { SliderField } from "./SliderField";
import { useEditor3D } from "./editor3dContext";

const DEFAULT_FOV = 45;
const DEFAULT_THETA = 0;
const DEFAULT_PHI = 90;

export function Camera3DPanel() {
  const { scene, refresh, log } = useEditor3D();
  const camera = scene.camera;
  const [targetTheta, setTargetTheta] = useState(camera.theta);
  const [targetPhi, setTargetPhi] = useState(camera.phi);
  const [duration, setDuration] = useState(1.5);

  const cameraAnimations = Animation3DUI.getCameraAnimCreationUIData(scene);
  const timeline = Animation3DUI.getTimelineData(scene);
  const playback = Animation3DUI.getPlaybackData(scene);
  const cameraTimeline = timeline.animations.filter(
    (animation) => animation.targetType === "camera3d",
  );

  const addCameraAnimation = (name: Animation3DName) => {
    const input: Animation3DInput = {
      duration: Values.number(duration),
      easing: Easing.easeInOut,
    };

    if (name === Animation3DName.ThetaTo || name === Animation3DName.OrbitTo) {
      input.theta = Values.number(targetTheta);
    }
    if (name === Animation3DName.PhiTo || name === Animation3DName.OrbitTo) {
      input.phi = Values.number(targetPhi);
    }

    try {
      const creation = cameraAnimations.find((item) => item.name === name);
      if (!creation) throw new Error(`Animation ${name} is not available.`);
      creation.create(input);
      log("success", `Added ${name} camera animation`);
      refresh();
    } catch (error) {
      log("error", `Could not add ${name}: ${String(error)}`);
    }
  };

  const commitFov = (fov: number) => {
    camera.camera.fov = Math.min(170, Math.max(1, fov));
    camera.frame();
    refresh();
  };

  const commitTarget = (axis: "x" | "y" | "z", value: number) => {
    camera.setTarget({
      x: axis === "x" ? value : camera.target.x,
      y: axis === "y" ? value : camera.target.y,
      z: axis === "z" ? value : camera.target.z,
    });
    refresh();
  };

  const commitOrbit = (axis: "theta" | "phi", value: number) => {
    const nextTheta = axis === "theta" ? value : camera.theta;
    const nextPhi = axis === "phi" ? value : camera.phi;
    camera.setOrbit(nextTheta, nextPhi);
    refresh();
  };

  return (
    <div className="flex h-full min-h-0 flex-col">
      <PanelHeader title="Camera" icon={<CameraIcon />}>
        <Badge variant="outline" className="h-5 font-mono">
          {camera.camera.fov.toFixed(0)}°
        </Badge>
      </PanelHeader>

      <ScrollArea className="min-h-0 flex-1">
        <CollapsibleSection
          title="Projection"
          icon={<CameraIcon className="size-3" />}
          defaultOpen
        >
          <div className="space-y-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Perspective camera orbiting the focus target. One world unit
              spans {PIXELS_PER_UNIT} CSS pixels at the target plane.
            </p>

            <SliderField
              label="Vertical Field of View"
              hint="deg"
              value={camera.camera.fov}
              min={10}
              max={150}
              step={1}
              onChange={commitFov}
            />

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground pt-1">
              <Badge variant="outline" className="font-mono">
                <Ruler /> {camera.distance.toFixed(2)} units away
              </Badge>
              <Badge variant="outline" className="font-mono">
                {camera.width} × {camera.height} px
              </Badge>
            </div>
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Orbit"
          icon={<Orbit className="size-3" />}
          defaultOpen
        >
          <div className="space-y-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              Polar camera controls. Theta is the horizontal angle around the
              target; phi is the vertical angle from the top (+Y) axis.
            </p>

            <SliderField
              label="Theta"
              hint="deg"
              value={camera.theta}
              min={-180}
              max={180}
              step={1}
              onChange={(val) => commitOrbit("theta", val)}
            />
            <SliderField
              label="Phi"
              hint="deg"
              value={camera.phi}
              min={1}
              max={179}
              step={1}
              onChange={(val) => commitOrbit("phi", val)}
            />
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Camera animations"
          icon={<Play className="size-3" />}
          defaultOpen
        >
          <div className="space-y-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              ThetaTo, PhiTo and OrbitTo animate the polar camera on the shared
              3D timeline. They are ideal for sweeping around a scene.
            </p>

            <SliderField
              label="Target theta"
              hint="deg"
              value={targetTheta}
              min={-180}
              max={180}
              step={1}
              onChange={setTargetTheta}
            />
            <SliderField
              label="Target phi"
              hint="deg"
              value={targetPhi}
              min={1}
              max={179}
              step={1}
              onChange={setTargetPhi}
            />
            <SliderField
              label="Duration"
              hint="s"
              value={duration}
              min={0.25}
              max={10}
              step={0.25}
              onChange={setDuration}
            />

            <div className="grid grid-cols-3 gap-1">
              {cameraAnimations.map((animation) => (
                <Button
                  key={animation.name}
                  variant="outline"
                  size="xs"
                  className="w-full px-1"
                  onClick={() => addCameraAnimation(animation.name)}
                >
                  {animation.name}
                </Button>
              ))}
            </div>

            <div className="flex items-center gap-1">
              <Button
                variant="secondary"
                size="xs"
                className="flex-1"
                onClick={() => {
                  timeline.play();
                  refresh({ record: false });
                }}
              >
                <Play /> Play
              </Button>
              <Button
                variant="outline"
                size="icon-xs"
                onClick={() => {
                  timeline.pause();
                  refresh({ record: false });
                }}
              >
                <Pause />
              </Button>
              <Button
                variant="outline"
                size="icon-xs"
                onClick={() => {
                  timeline.stop();
                  refresh({ record: false });
                }}
              >
                <Square />
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5 text-[10px] text-muted-foreground">
              <Badge variant="outline" className="font-mono">
                {playback.currentTime.toFixed(2)} / {timeline.totalDuration.toFixed(2)} s
              </Badge>
              <Badge variant="outline" className="font-mono">
                {cameraTimeline.length} camera animation
                {cameraTimeline.length === 1 ? "" : "s"}
              </Badge>
            </div>

            {cameraTimeline.length > 0 && (
              <div className="space-y-1">
                {cameraTimeline.map((animation) => (
                  <div
                    key={animation.id}
                    className="flex items-center gap-2 rounded-md border border-border/60 px-2 py-1 text-[10px]"
                  >
                    <span className="min-w-0 flex-1 truncate font-mono">
                      {animation.name}
                    </span>
                    <span className="shrink-0 text-muted-foreground">
                      {animation.start.toFixed(2)}–{animation.end.toFixed(2)}s
                    </span>
                    <Button
                      variant="ghost"
                      size="icon-xs"
                      onClick={() => {
                        animation.remove();
                        refresh();
                      }}
                    >
                      <Trash2 />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </CollapsibleSection>

        <CollapsibleSection
          title="Focus target"
          icon={<Crosshair className="size-3" />}
          defaultOpen
        >
          <div className="space-y-3">
            <p className="text-[10px] leading-relaxed text-muted-foreground">
              World-space point at the centre of the viewport, in world units.
            </p>

            {(["x", "y", "z"] as const).map((axis) => (
              <SliderField
                key={axis}
                label={`Target ${axis.toUpperCase()}`}
                hint="units"
                value={camera.target[axis]}
                min={-15}
                max={15}
                step={0.25}
                onChange={(val) => commitTarget(axis, val)}
              />
            ))}

            <Button
              variant="outline"
              size="xs"
              className="w-full mt-2"
              onClick={() => {
                camera.camera.fov = DEFAULT_FOV;
                camera.theta = DEFAULT_THETA;
                camera.phi = DEFAULT_PHI;
                setTargetTheta(DEFAULT_THETA);
                setTargetPhi(DEFAULT_PHI);
                camera.setTarget({ x: 0, y: 0, z: 0 });
                refresh();
              }}
            >
              <Crosshair /> Reset camera
            </Button>
          </div>
        </CollapsibleSection>
      </ScrollArea>
    </div>
  );
}
