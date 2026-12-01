export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/auth';
import { isIcalendar, parseICS } from '@/lib/ical';

const FERIENHAUSLIEBE_ICAL = (accommodationId: string) =>
  `https://ferienhausliebe.de/?feed=mphb.ics&accommodation_id=${accommodationId}`;

export async function POST(req: Request) {
  try {
    // Only enforce authentication in production to allow local testing
    if (process.env.NODE_ENV !== 'development') {
      const session = await auth();
      if (!session || !session.user) {
        const authHeader = req.headers.get('Authorization');
        if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
          return new NextResponse('Unauthorized', { status: 401 });
        }
      }
    }

    let urlsToSync = [];
    try {
      const body = await req.json();
      if (body.urls) urlsToSync = body.urls;
    } catch(e) {
      // It's okay, maybe a GET request with no body
    }

    
    // Define the calendars and map them to their specific rooms
    const calendarsToSync = [
      { url: process.env.AIRBNB_ICAL_RESIDENCE, room: "THE RESIDENCE", source: "AIRBNB" },
      { url: process.env.AIRBNB_ICAL_RETREAT, room: "THE RETREAT", source: "AIRBNB" },
      { url: process.env.AIRBNB_ICAL_HIDEAWAY, room: "THE ALPINE HIDEAWAY", source: "AIRBNB" },
      { url: process.env.BOOKING_ICAL_RESIDENCE, room: "THE RESIDENCE", source: "BOOKING" },
      { url: process.env.BOOKING_ICAL_RETREAT, room: "THE RETREAT", source: "BOOKING" },
      { url: process.env.BOOKING_ICAL_HIDEAWAY, room: "THE ALPINE HIDEAWAY", source: "BOOKING" },
      // ferienhausliebe.de (seit November 2026). Die Feed-Adressen enthalten nur die
      // öffentliche Unterkunfts-ID, darum stehen sie hier statt als Umgebungsvariable.
      { url: FERIENHAUSLIEBE_ICAL("1215359"), room: "THE RESIDENCE", source: "FERIENHAUSLIEBE" },
      { url: FERIENHAUSLIEBE_ICAL("1220031"), room: "THE RETREAT", source: "FERIENHAUSLIEBE" },
      { url: FERIENHAUSLIEBE_ICAL("1321118"), room: "THE ALPINE HIDEAWAY", source: "FERIENHAUSLIEBE" },
      // Support manual override from request body if needed
      ...urlsToSync.map((u: string) => ({ url: u, room: "ALL", source: u.includes('booking') ? 'BOOKING' : 'EXTERNAL' }))
    ].filter(c => c.url);

    let importedCount = 0;

    for (const cal of calendarsToSync) {
      if (!cal.url) continue;
      
      try {
        const response = await fetch(cal.url as string);
        if (!response.ok) continue;
        
        const icsData = await response.text();
        if (!isIcalendar(icsData)) {
          console.error(`Kein Kalender von ${cal.url} – bisherige Sperren bleiben stehen`);
          continue;
        }
        const events = parseICS(icsData);

        // Clear out old synced dates for this specific room and source
        await db.blockedDate.deleteMany({
          where: { source: cal.source, room: cal.room }
        });

        for (const event of events) {
          await db.blockedDate.create({
            data: {
              startDate: event.start,
              endDate: event.end,
              reason: event.summary || `Gast über ${cal.source}`,
              source: cal.source,
              room: cal.room
            }
          });
          importedCount++;
        }
      } catch (err) {
        console.error(`Error parsing ${cal.url}:`, err);
      }
    }

    return NextResponse.json({ success: true, importedCount });

  } catch (error: any) {
    console.error('iCal Import Error:', error);
    return NextResponse.json({ error: error.message, stack: error.stack }, { status: 500 });
  }
}

export async function GET(req: Request) {
  return POST(req);
}
