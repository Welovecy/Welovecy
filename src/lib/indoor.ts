/** Categories that are indoors, for "something to do when it rains". */
export const INDOOR_CATS = new Set(["Museum", "Art museum", "Art gallery", "Aquarium", "Planetarium", "Indoor attraction", "Theatre", "Shopping centre", "Cinema", "Arts centre", "Arts centre and venue", "Visitor centre", "Information centre", "Indoor play", "Bowling", "Escape rooms", "Trampoline park", "Bowling and indoor play", "Planetarium and observatory", "Laser tag", "Laser tag and tag games", "Virtual reality", "Board game café"]);
export const isIndoor = (cat?: string) => !!cat && INDOOR_CATS.has(cat);
