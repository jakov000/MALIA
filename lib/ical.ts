// Leichtgewichtiger iCal-Parser für den Kalender-Import (Airbnb, Booking.com,
// ferienhausliebe.de). Eigene Umsetzung statt node-ical wegen Turbopack-Problemen.

export type IcalEvent = { start: Date; end: Date; summary?: string };

/**
 * Nur eine Antwort, die wirklich ein Kalender ist, darf die bisherigen
 * Sperren einer Quelle ersetzen. Liefert ein Portal stattdessen eine
 * Fehlerseite, blieben sonst alle Termine dieser Quelle bis zum nächsten
 * Abgleich ungesperrt.
 */
export const isIcalendar = (body: string) => body.includes('BEGIN:VCALENDAR') && body.includes('END:VCALENDAR');

export function parseICS(icsData: string): IcalEvent[] {
  const events: IcalEvent[] = [];
  const lines = icsData.split(/\r?\n/);
  let currentEvent: Partial<IcalEvent> | null = null;

  for (const line of lines) {
    if (line.startsWith('BEGIN:VEVENT')) {
      currentEvent = {};
    } else if (line.startsWith('END:VEVENT')) {
      if (currentEvent && currentEvent.start && currentEvent.end) {
        events.push(currentEvent as IcalEvent);
      }
      currentEvent = null;
    } else if (currentEvent) {
      if (line.startsWith('DTSTART')) {
        currentEvent.start = parseIcalDate(line.substring(line.indexOf(':') + 1));
      } else if (line.startsWith('DTEND')) {
        currentEvent.end = parseIcalDate(line.substring(line.indexOf(':') + 1));
      } else if (line.startsWith('SUMMARY')) {
        currentEvent.summary = line.substring(line.indexOf(':') + 1);
      }
    }
  }
  return events;
}

function parseIcalDate(val: string) {
  // val is like 20250323 or 20250323T140000Z
  const y = val.substring(0, 4);
  const m = val.substring(4, 6);
  const d = val.substring(6, 8);
  // Set to midday to safely avoid timezone offset shifting dates backwards into previous day
  return new Date(`${y}-${m}-${d}T12:00:00Z`);
}
