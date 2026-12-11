import { Composition } from "remotion";
import { SigaSiga, SIGA_DUR } from "./episodes/SigaSiga";
import { HowToAdd, HOWTO_DUR } from "./episodes/HowToAdd";
import { SigaLook, LOOK_DUR, SigaLookB, LOOKB_DUR } from "./episodes/SigaLook";
import { Sunday2040 } from "./episodes/Sunday2040";
import { RushHour } from "./episodes/RushHour";
import { Rock, DUR } from "./episodes/Rock";
import { Finikoudes, DUR as FDUR } from "./episodes/Finikoudes";
import { NotYet, DUR as NDUR } from "./episodes/NotYet";
import { Landed, LANDED_DUR } from "./episodes/Landed";
import { LandedLook } from "./episodes/LandedLook";
import { PaphosLook } from "./episodes/PaphosLook";
import { Paphos, PAPHOS_DUR } from "./episodes/Paphos";
export const Root = () => (
  <>
    <Composition id="s01-9x16" component={Sunday2040} durationInFrames={720} fps={30} width={1080} height={1920} />
    <Composition id="s01-4x5" component={Sunday2040} durationInFrames={720} fps={30} width={1080} height={1350} />
    <Composition id="i01-9x16" component={RushHour} durationInFrames={1200} fps={30} width={1080} height={1920} />
    <Composition id="i01-16x9" component={RushHour} durationInFrames={1200} fps={30} width={1920} height={1080} />
    <Composition id="s02-9x16" component={Rock} durationInFrames={DUR} fps={30} width={1080} height={1920} defaultProps={{ vo: undefined as string | undefined }} />
    <Composition id="s02-4x5" component={Rock} durationInFrames={DUR} fps={30} width={1080} height={1350} defaultProps={{ vo: undefined as string | undefined }} />
    <Composition id="a01-9x16" component={Finikoudes} durationInFrames={FDUR} fps={30} width={1080} height={1920} defaultProps={{ vo: undefined as string | undefined }} />
    <Composition id="h01-9x16" component={HowToAdd} durationInFrames={HOWTO_DUR} fps={30} width={1080} height={1920} />
    <Composition id="e02-9x16" component={SigaSiga} durationInFrames={SIGA_DUR} fps={30} width={1080} height={1920} />
    <Composition id="e02-look-b" component={SigaLookB} durationInFrames={LOOKB_DUR} fps={30} width={1080} height={1920} />
    <Composition id="e02-look" component={SigaLook} durationInFrames={LOOK_DUR} fps={30} width={1080} height={1920} />
    <Composition id="a02-9x16" component={NotYet} durationInFrames={NDUR} fps={30} width={1080} height={1920} defaultProps={{ pearl: undefined as string | undefined }} />
    <Composition id="d01-9x16" component={Landed} durationInFrames={LANDED_DUR} fps={30} width={1080} height={1920} />
    <Composition id="d02-9x16" component={Paphos} durationInFrames={PAPHOS_DUR} fps={30} width={1080} height={1920} />
    <Composition id="d02-look" component={PaphosLook} durationInFrames={1} fps={30} width={1080} height={1920} />
    <Composition id="d01-look" component={LandedLook} durationInFrames={1} fps={30} width={1080} height={1920} />
  </>
);
