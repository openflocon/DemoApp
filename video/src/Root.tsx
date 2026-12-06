import {Composition} from "remotion";
import {ScenesVideo} from "./scenes/ScenesVideo";
import {v1} from "./scenes/videos/v1";
import {v2} from "./scenes/videos/v2";
import {v3} from "./scenes/videos/v3";
import {videoFrames, type ScenesSpec} from "./scenes/spec";
import {FPS, FRAME} from "./scenes/theme";

/** Scene-template cuts, registered as `<id>-scenes`. */
const SCENE_SPECS: ScenesSpec[] = [v1, v2, v3];

export const Root: React.FC = () => (
  <>
    {SCENE_SPECS.map((spec) => (
      <Composition key={spec.id} id={`${spec.id}-scenes`} component={ScenesVideo} durationInFrames={videoFrames(spec)} fps={FPS} width={FRAME.w} height={FRAME.h} defaultProps={{spec}} />
    ))}
  </>
);
