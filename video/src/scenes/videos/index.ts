import type {ScenesSpec} from "../spec";
import {v1} from "./v1";
import {v2} from "./v2";
import {v3} from "./v3";
import {v4} from "./v4";

/** Every cut: registered as composition `<id>-scenes` and checked by validate.test.ts. */
export const SCENE_SPECS: ScenesSpec[] = [v1, v2, v3, v4];
