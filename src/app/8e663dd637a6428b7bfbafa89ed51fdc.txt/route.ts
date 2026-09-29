import { NextResponse } from 'next/server';

/**
 * IndexNow key file: proves control of homework-kid.online to IndexNow
 * partners (Bing, Yandex, Seznam, Naver...). Key must match the file name.
 * Served as text/plain at /<key>.txt — same value is used when submitting
 * URLs via the IndexNow API.
 */
export const dynamic = 'force-static';

export function GET() {
  return new NextResponse('8e663dd637a6428b7bfbafa89ed51fdc\n', {
    headers: { 'content-type': 'text/plain; charset=utf-8' },
  });
}
