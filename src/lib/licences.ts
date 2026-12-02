/** Creative Commons licences must be linked (or quoted) wherever the photo is credited. */
const LICENCE_URL: Record<string, string> = {
  "CC BY-SA 4.0": "https://creativecommons.org/licenses/by-sa/4.0/",
  "CC BY-SA 3.0": "https://creativecommons.org/licenses/by-sa/3.0/",
  "CC BY-SA 2.0": "https://creativecommons.org/licenses/by-sa/2.0/",
  "CC BY 3.0": "https://creativecommons.org/licenses/by/3.0/",
  "CC BY 3.0 de": "https://creativecommons.org/licenses/by/3.0/de/",
  "CC BY 2.0": "https://creativecommons.org/licenses/by/2.0/",
  "CC BY 4.0": "https://creativecommons.org/licenses/by/4.0/",
  "CC0": "https://creativecommons.org/publicdomain/zero/1.0/",
  "Free Art License": "https://artlibre.org/licence/lal/en/",
};
export const licenceUrl = (l: string) => LICENCE_URL[l];
/** Credit lines that need no licence link: permission from the owner, or public domain. */
export const NO_LINK = new Set(["Public domain", "Courtesy of the venue", "Courtesy of the operator", "With the contributor's permission", "Our own photography", ""]);
