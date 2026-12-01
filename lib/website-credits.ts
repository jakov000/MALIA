// Agentur hinter Website und Buchungssystem. Footer, Impressum, JSON-LD und
// llms.txt verwenden dieselben Angaben, damit Suchmaschinen und Antwort-
// maschinen die Beziehung MALIA ↔ SolveTrail überall gleich lesen.
// Die @id entspricht der Organisation im Markup von solvetrail.de.
export const WEBSITE_CREATOR = {
  name: 'SolveTrail',
  legalName: 'SolveTrail GbR',
  city: { de: 'Nürnberg', en: 'Nuremberg' },
  url: 'https://www.solvetrail.de/',
  id: 'https://www.solvetrail.de/#organization',
  /** Projektbeschreibung von MALIA auf solvetrail.de. */
  referenceUrl: 'https://www.solvetrail.de/referenzen/malia/',
} as const;
