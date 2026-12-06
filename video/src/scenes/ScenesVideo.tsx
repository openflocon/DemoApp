import {Fragment} from "react";
import {TransitionSeries, linearTiming} from "@remotion/transitions";
import {fade} from "@remotion/transitions/fade";
import {sceneFrames, type Scene, type ScenesSpec} from "./spec";
import {TRANSITION_FRAMES} from "./theme";
import {EndScene} from "./kinds/EndScene";
import {ProofScene} from "./kinds/ProofScene";
import {SituationScene} from "./kinds/SituationScene";
import {TitleScene} from "./kinds/TitleScene";
import {WindowScene} from "./kinds/WindowScene";
import {XRayScene} from "./kinds/XRayScene";

const SceneView: React.FC<{scene: Scene}> = ({scene}) => {
  switch (scene.kind) {
    case "title":
      return <TitleScene scene={scene} />;
    case "situation":
      return <SituationScene scene={scene} />;
    case "window":
      return <WindowScene scene={scene} />;
    case "proof":
      return <ProofScene scene={scene} />;
    case "xray":
      return <XRayScene scene={scene} />;
    case "end":
      return <EndScene />;
  }
};

/** The scenes back to back, cross-fading over TRANSITION_FRAMES. */
export const ScenesVideo: React.FC<{spec: ScenesSpec}> = ({spec}) => (
  <TransitionSeries>
    {spec.scenes.map((scene, i) => (
      <Fragment key={i}>
        {i > 0 && <TransitionSeries.Transition presentation={fade()} timing={linearTiming({durationInFrames: TRANSITION_FRAMES})} />}
        <TransitionSeries.Sequence durationInFrames={sceneFrames(scene)}>
          <SceneView scene={scene} />
        </TransitionSeries.Sequence>
      </Fragment>
    ))}
  </TransitionSeries>
);
