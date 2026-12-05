import {AbsoluteFill} from "remotion";
import {BACKGROUND} from "../theme";

export const Background: React.FC<{children?: React.ReactNode}> = ({children}) => <AbsoluteFill style={{background: BACKGROUND}}>{children}</AbsoluteFill>;
