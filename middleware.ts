import { updateSession } from '@/lib/supabase/proxy'
import { type NextRequest } from 'next/server'

// Middleware to handle Supabase session management
export async function middleware(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    /*
     * Match only protected paths that require authentication:
     * - /dashboard (and all sub-paths)
     * Exclude all other paths including:
     * - / (home page)
     * - /auth/* (authentication pages)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - images - .svg, .png, .jpg, .jpeg, .gif, .webp
     * - api routes
     */
    '/dashboard/:path*',
  ],
}
