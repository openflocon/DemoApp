import {Composition} from "remotion";
import {ScenesVideo} from "./scenes/ScenesVideo";
import {SCENE_SPECS} from "./scenes/videos";
import {videoFrames} from "./scenes/spec";
import {FPS, FRAME} from "./scenes/theme";

export const Root: React.FC = () => (
  <>
    {SCENE_SPECS.map((spec) => (
      <Composition key={spec.id} id={`${spec.id}-scenes`} component={ScenesVideo} durationInFrames={videoFrames(spec)} fps={FPS} width={FRAME.w} height={FRAME.h} defaultProps={{spec}} />
    ))}
  </>
);
