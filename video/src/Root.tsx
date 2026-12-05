import {Composition} from "remotion";
import {DIMENSIONS, PromoVideo, totalFrames, type Format} from "./PromoVideo";
import {FPS} from "./layout";
import {v1} from "./videos/v1";
import {v2} from "./videos/v2";
import {v3} from "./videos/v3";
import {ScenesVideo} from "./scenes/ScenesVideo";
import {sample} from "./scenes/sample";
import {v1 as v1Scenes} from "./scenes/videos/v1";
import {v2 as v2Scenes} from "./scenes/videos/v2";
import {v3 as v3Scenes} from "./scenes/videos/v3";
import {videoFrames, type ScenesSpec} from "./scenes/spec";
import {FPS as SCENES_FPS, FRAME} from "./scenes/theme";

const formats: Format[] = ["4x5", "16x9"];

/** Scene-template cuts, registered as `<id>-scenes`. */
const SCENE_SPECS: ScenesSpec[] = [v1Scenes, v2Scenes, v3Scenes];

export const Root: React.FC = () => (
  <>
    {[v1, v2, v3].flatMap((spec) =>
      formats.map((format) => (
        <Composition
          key={`${spec.id}-${format}`}
          id={`${spec.id}-${format}`}
          component={PromoVideo}
          durationInFrames={totalFrames(spec)}
          fps={FPS}
          {...DIMENSIONS[format]}
          defaultProps={{spec, format}}
        />
      )),
    )}
    {[...SCENE_SPECS.map((spec) => [`${spec.id}-scenes`, spec] as const), ["scenes-sample", sample] as const].map(([id, spec]) => (
      <Composition key={id} id={id} component={ScenesVideo} durationInFrames={videoFrames(spec)} fps={SCENES_FPS} width={FRAME.w} height={FRAME.h} defaultProps={{spec}} />
    ))}
  </>
);
