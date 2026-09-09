import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
  const cookie = request.cookies.get('language')?.value;
  const url = new URL(request.url);
  const lang = url.searchParams.get('lang') || cookie || 'en';

  // Validate language
  const validLangs = ['en', 'ar', 'fr'];
  const finalLang = validLangs.includes(lang) ? lang : 'en';

  // Set language cookie for 30 days
  const response = NextResponse.next();
  response.cookies.set('language', finalLang, {
    maxAge: 60 * 60 * 24 * 30,
    path: '/',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });

  return response;
}

// Configure matcher to run on all pages
export const config = {
  matcher: ['/((?!api|_next|favicon.ico|static).*)'],
};
