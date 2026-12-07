/**
 * Greek for the pages locals use every day, starting with the bus stop page. One flat list, so a Greek speaker
 * can read it top to bottom and correct it in one place. Keys are the English text.
 */
export type Lang = "en" | "el";
export const EL: Record<string, string> = {
  "Bus stop": "Στάση λεωφορείου",
  "Next buses": "Επόμενα λεωφορεία",
  "Towards": "Προς",
  "and": "και",
  "Last stop: buses end their journey here": "Τερματική στάση: τα λεωφορεία τελειώνουν εδώ τη διαδρομή τους",
  "Walking directions": "Οδηγίες με τα πόδια",
  "All routes": "Όλες οι γραμμές",
  "More about this stop (in English)": "Περισσότερα για αυτή τη στάση (στα Αγγλικά)",
  "Now": "Τώρα",
  "in {n} min": "σε {n} λεπτά",
  "Tomorrow": "Αύριο",
  "Live": "Ζωντανά",
  "Timetable": "Δρομολόγιο",
  "on time": "στην ώρα του",
  "{n} min late": "{n}΄ καθυστέρηση",
  "{n} min early": "{n}΄ νωρίτερα",
  "No departures listed for this stop.": "Δεν υπάρχουν αναχωρήσεις για αυτή τη στάση.",
  "We're updating the timetable. Check the operator's timetable for now.": "Ενημερώνουμε τα δρομολόγια. Προς το παρόν, δείτε το πρόγραμμα της εταιρείας λεωφορείων.",
  "No buses due from here for a while. Check the timetable for tomorrow.": "Δεν αναμένεται λεωφορείο σύντομα από εδώ. Δείτε τα αυριανά δρομολόγια.",
  "“Timetable” is the official scheduled time at this stop. “Live” means the bus is reporting where it is, so the time includes its delay.": "«Δρομολόγιο» είναι η επίσημη προγραμματισμένη ώρα σε αυτή τη στάση. «Ζωντανά» σημαίνει ότι το λεωφορείο στέλνει τη θέση του, άρα η ώρα περιλαμβάνει την καθυστέρησή του.",
  "Times refresh by themselves every 30 seconds.": "Οι ώρες ανανεώνονται μόνες τους κάθε 30 δευτερόλεπτα.",
  // bottom bar: six labels share a phone's width, so each stays under eight letters
  "Home": "Αρχική", "Explore": "Οδηγός", "Around": "Κοντά", "Saved": "Σωσμένα", "Search": "Εύρεση", "Ask": "Ρώτα",
  "Larnaca": "Λάρνακα", "Nicosia": "Λευκωσία", "Limassol": "Λεμεσός", "Paphos": "Πάφος", "Paralimni": "Παραλίμνι",
};
/** The Greek for an English line, or the English when we have none yet. `{n}` is filled in. */
export function tr(lang: Lang | undefined, en: string, n?: number): string {
  const s = lang === "el" ? EL[en] ?? en : en;
  return n === undefined ? s : s.replace("{n}", String(n));
}
