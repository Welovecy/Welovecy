import Link from "next/link";

// For someone planning from abroad (the "planning a trip" mode, set before paint from the phone's clock): the three things a
// hotel page should lead to next. Visitors from the UK were reading 1.6 pages and leaving (3 to 16 Dec 2026). Shown by CSS in
// that mode only, so a guest already in Cyprus is not given planning links they do not need.
const AIRPORT: Record<string, [string, string]> = {
  ayianapa: ["/guides/larnaca-airport-to-ayia-napa-and-protaras", "From Larnaca Airport"],
  protaras: ["/guides/larnaca-airport-to-ayia-napa-and-protaras", "From Larnaca Airport"],
  paphos: ["/guides/paphos-airport-to-paphos-and-coral-bay", "From Paphos Airport"],
  akamas: ["/guides/paphos-airport-to-paphos-and-coral-bay", "From Paphos Airport"],
  limassol: ["/guides/larnaca-and-paphos-airport-to-limassol", "From either airport"],
};

export function PlanStay({ name, dest, destName, around }: { name: string; dest: string; destName: string; around?: string }) {
  const air = AIRPORT[dest];
  return (
    <section className="plan-stay" aria-labelledby="h-planstay">
      <h2 id="h-planstay" className="dsec-h">Planning a stay here?</h2>
      <ul className="ios-group">
        {around ? <li><Link className="ios-row" href={around}><span className="ios-row-t"><strong>What is around {name}</strong><span>Beach, shops, bus stop and pharmacy, with walking estimates</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li> : null}
        {air ? <li><Link className="ios-row" href={air[0]}><span className="ios-row-t"><strong>Getting here from the airport</strong><span>{air[1]}: bus, shuttle and taxi</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li> : null}
        <li><Link className="ios-row" href="/weather"><span className="ios-row-t"><strong>The weather when you go</strong><span>Sun, sea temperature and rain, month by month</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
        <li><Link className="ios-row" href={`/destinations/${dest}`}><span className="ios-row-t"><strong>What {destName} is like</strong><span>Beaches, sights and getting around</span></span><i className="ios-chev" aria-hidden="true">›</i></Link></li>
      </ul>
    </section>
  );
}
