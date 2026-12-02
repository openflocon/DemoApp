import {Composition} from "remotion";
import {DIMENSIONS, PromoVideo, totalFrames, type Format} from "./PromoVideo";
import {FPS} from "./layout";
import {v1} from "./videos/v1";
import {v2} from "./videos/v2";
import {v3} from "./videos/v3";

const formats: Format[] = ["4x5", "16x9"];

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
  </>
);
