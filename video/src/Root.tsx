import { Composition } from "remotion";
import { Sunday2040 } from "./episodes/Sunday2040";
import { RushHour } from "./episodes/RushHour";
export const Root = () => (
  <>
    <Composition id="s01-9x16" component={Sunday2040} durationInFrames={720} fps={30} width={1080} height={1920} />
    <Composition id="s01-4x5" component={Sunday2040} durationInFrames={720} fps={30} width={1080} height={1350} />
    <Composition id="i01-9x16" component={RushHour} durationInFrames={1200} fps={30} width={1080} height={1920} />
    <Composition id="i01-16x9" component={RushHour} durationInFrames={1200} fps={30} width={1920} height={1080} />
  </>
);
