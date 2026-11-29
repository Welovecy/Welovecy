/** Minimal GTFS-Realtime reader: trip updates only (stop, route, scheduled time, delay). No dependencies. */

export type LiveUpdate = { stop: string; route: string; sched: number; delay: number }; // sched: epoch seconds

type Span = [number, number];

function reader(b: Uint8Array) {
  const varint = (pos: { i: number }) => {
    let r = 0n, s = 0n, x: number;
    do { x = b[pos.i++]; r |= BigInt(x & 127) << s; s += 7n; } while (x & 128 && pos.i < b.length);
    return r;
  };
  function* fields(span: Span): Generator<[number, number, bigint | Span]> {
    const pos = { i: span[0] };
    while (pos.i < span[1]) {
      const k = Number(varint(pos)), f = k >> 3, w = k & 7;
      if (w === 0) yield [f, w, varint(pos)];
      else if (w === 2) { const n = Number(varint(pos)); yield [f, w, [pos.i, pos.i + n]]; pos.i += n; }
      else if (w === 1) pos.i += 8;
      else if (w === 5) pos.i += 4;
      else return;
    }
  }
  return fields;
}

/** int64 / int32 fields arrive as unsigned varints; negative numbers wrap around 2^64. */
const signed = (v: bigint) => Number(v >= 1n << 63n ? v - (1n << 64n) : v);

export function decodeTripUpdates(b: Uint8Array): { t: number; u: LiveUpdate[] } {
  const fields = reader(b);
  const dec = new TextDecoder();
  const str = (s: Span) => dec.decode(b.subarray(s[0], s[1]));
  let t = 0;
  const u: LiveUpdate[] = [];
  for (const [f, w, v] of fields([0, b.length])) {
    if (w !== 2) continue;
    const span = v as Span;
    if (f === 1) { for (const [hf, , hv] of fields(span)) if (hf === 3) t = signed(hv as bigint); continue; }
    if (f !== 2) continue;
    for (const [ef, ew, ev] of fields(span)) {
      if (ef !== 3 || ew !== 2) continue; // trip_update
      let route = "";
      const stops: { stop: string; time: number; delay: number | null }[] = [];
      for (const [tf, tw, tv] of fields(ev as Span)) {
        if (tw !== 2) continue;
        if (tf === 1) for (const [df, dw, dv] of fields(tv as Span)) { if (df === 5 && dw === 2) route = str(dv as Span); }
        if (tf === 2) {
          let stop = "", time = 0, delay: number | null = null, dep = false;
          for (const [sf, sw, sv] of fields(tv as Span)) {
            if (sf === 4 && sw === 2) stop = str(sv as Span);
            if ((sf === 2 || sf === 3) && sw === 2) {
              if (sf === 2 && dep) continue; // departure wins over arrival
              let tt = 0, dd: number | null = null;
              for (const [xf, xw, xv] of fields(sv as Span)) { if (xw !== 0) continue; if (xf === 1) dd = signed(xv as bigint); if (xf === 2) tt = signed(xv as bigint); }
              if (tt) { time = tt; delay = dd; dep = sf === 3; }
            }
          }
          if (stop && time) stops.push({ stop, time, delay });
        }
      }
      for (const s of stops) if (s.delay !== null) u.push({ stop: s.stop, route, sched: s.time - s.delay, delay: s.delay });
    }
  }
  return { t, u };
}
