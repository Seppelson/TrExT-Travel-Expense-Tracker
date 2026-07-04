import { createServerClient } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import createMiddleware from "next-intl/middleware"
import { routing } from "@/i18n/routing"

const handleI18nRouting = createMiddleware(routing)

export async function proxy(request: NextRequest) {
  // Resolve/redirect the locale first. If next-intl decides the request needs
  // a locale-prefix redirect, return it immediately — the follow-up request
  // re-enters this function with the prefix in place, where auth runs below.
  const intlResponse = handleI18nRouting(request)
  if (intlResponse.headers.get("location")) {
    return intlResponse
  }

  // Reuse the same response object next-intl produced so its resolved-locale
  // header/cookie survive — don't replace it with a fresh NextResponse.next().
  const supabaseResponse = intlResponse

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll()
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          )
        },
      },
    }
  )

  const { data: { user } } = await supabase.auth.getUser()

  const { pathname } = request.nextUrl

  // Strip the locale prefix so the auth-guard checks stay locale-agnostic.
  const locale =
    routing.locales.find((l) => pathname === `/${l}` || pathname.startsWith(`/${l}/`)) ??
    routing.defaultLocale
  const pathnameWithoutLocale = pathname.slice(`/${locale}`.length) || "/"

  // Protect app routes
  if (!user && pathnameWithoutLocale.startsWith("/dashboard")) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url))
  }
  if (!user && pathnameWithoutLocale.startsWith("/groups")) {
    return NextResponse.redirect(new URL(`/${locale}/login`, request.url))
  }

  // Redirect logged-in users away from login
  if (user && pathnameWithoutLocale === "/login") {
    return NextResponse.redirect(new URL(`/${locale}/dashboard`, request.url))
  }

  return supabaseResponse
}

export const config = {
  matcher: [
    "/((?!api|auth/callback|_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
}
