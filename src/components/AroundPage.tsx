import Link from "next/link";
import { SendWhatsApp } from "./SendWhatsApp";
import { See3d } from "./See3d";
import { map3dFor, map3dSceneOf } from "@/lib/map3d";
import type { LL } from "@/lib/types";
import type { Base } from "@/lib/store";
import { aroundData } from "@/lib/views";
import { getDest } from "@/lib/data";
import { directionsTo } from "@/lib/geo";
import { Crumbs } from "./Bits";
import { EssentialsGrid } from "./Essentials";
import { AroundExplorer } from "./AroundExplorer";
import { FeaturedBlock } from "./Cards";
import { FromBase } from "./FromBase";
import { StartHere, StayHere } from "./StayHere";
import { BusesNear } from "./Buses";
import { InHotel } from "./InHotel";

const TOWN: Record<string, string> = { ayianapa: "Ayia Napa", protaras: "Protaras", paphos: "Paphos", limassol: "Limassol", larnaca: "Larnaca", nicosia: "Nicosia" };

interface Props { ll: LL; name: string; sub: string; back: string; skip: string; stay?: Base; start?: Base }

export function AroundPage({ ll, name, sub, back, skip, stay, start }: Props) {
  const a = aroundData(ll, skip);
  const dest = getDest(a.dest);
  return (
    <>
      <div className="wrap">
        <Crumbs items={[["Home", "/"], [name, back], ["What's around"]]} />
        <div className="around-head">
          <p className="eyebrow">{stay ? sub : `Exploring around · ${sub}`}</p>
          <h1>{name}</h1>
          <FromBase ll={ll} skip={(stay ?? start)?.id} />
          <div className="actions">
            {stay ? <StayHere base={stay} /> : start ? <StartHere base={start} /> : null}
            <a className={`btn ${stay || start ? "btn-ghost" : "btn-primary"}`} href={directionsTo(ll)} target="_blank" rel="noopener noreferrer">Get directions</a>
            <Link className="btn btn-ghost" href={back}>{stay ? "Hotel details" : "About this place"}</Link>
            {stay ? <SendWhatsApp kind="around" label="Send to your group" text={`What's around ${name}: the beach, shops, buses and pharmacy.`} /> : null}
          </div>
        </div>
      </div>
      {stay ? <InHotel hotelId={stay.id} hotelName={name} /> : null}
      {stay && map3dFor(stay.id) ? <div className="wrap"><See3d href={map3dFor(stay.id)!} title="See it in 3D" sub={`${name} and what is around it`} from="around" id={stay.id} name={name} scene={map3dSceneOf(stay.id) ?? undefined} /></div> : null}
      <section className="wrap" aria-labelledby="h-ess" style={{ paddingBottom: 24 }}>
        <h2 id="h-ess" style={{ fontSize: 28, marginBottom: 16 }}>Closest to {name}</h2>
        <EssentialsGrid items={a.essentials} area={a.dest} areaName={dest?.name ?? ""} busHref="#buses" />
      </section>
      <section className="wrap" aria-labelledby="h-ar" style={{ paddingTop: 24 }}>
        <h2 id="h-ar" style={{ fontSize: 28, marginBottom: 16 }}>What&apos;s around</h2>
        <AroundExplorer center={ll} label={name} lists={a.lists} />
      </section>
      <BusesNear ll={ll} here={TOWN[a.dest] ?? ""} />
      {dest ? <FeaturedBlock destName={dest.name} /> : null}
    </>
  );
}
