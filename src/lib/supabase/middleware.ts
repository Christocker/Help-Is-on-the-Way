import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { safePath } from "@/lib/site";

const PROTECTED = ["/dashboard", "/appointments", "/book", "/profile", "/instructions", "/notifications", "/admin"];
// /auth/callback and /update-password are deliberately not here: people who
// open an email link while signed in must still reach them.
const SIGNED_OUT_ONLY = ["/login", "/signup", "/forgot-password"];

const isUnder = (pathname: string, routes: string[]) =>
  routes.some((route) => pathname === route || pathname.startsWith(`${route}/`));

export async function updateSession(request: NextRequest) {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseAnonKey) {
    // Without a database only the public pages can work.
    const { pathname } = request.nextUrl;
    if (!isUnder(pathname, [...PROTECTED, "/auth", "/update-password"])) return NextResponse.next({ request });
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.search = "";
    url.searchParams.set("error", "The app isn't connected to its database yet. Please try again later.");
    return NextResponse.redirect(url);
  }

  let response = NextResponse.next({ request });

  const supabase = createServerClient(supabaseUrl, supabaseAnonKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname, searchParams } = request.nextUrl;
  const isProtected = isUnder(pathname, PROTECTED);
  const isAdminRoute = isUnder(pathname, ["/admin"]);

  // Redirects must carry any session cookies refreshed above, otherwise the
  // new tokens are lost and the person is signed out.
  const redirectTo = (path: string, params: Record<string, string> = {}) => {
    const url = request.nextUrl.clone();
    const target = new URL(path, url);
    url.pathname = target.pathname;
    url.search = target.search;
    for (const [key, value] of Object.entries(params)) url.searchParams.set(key, value);
    const redirect = NextResponse.redirect(url);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return redirect;
  };

  if (!user) {
    if (!isProtected) return response;
    // Someone booking for the first time most likely needs an account.
    return redirectTo(isUnder(pathname, ["/book"]) ? "/signup" : "/login", { redirect: pathname + request.nextUrl.search });
  }

  const isSignedOutOnly = isUnder(pathname, SIGNED_OUT_ONLY);
  let isAdmin = false;
  if (isSignedOutOnly || pathname === "/" || isAdminRoute) {
    const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
    isAdmin = profile?.role === "admin";
  }

  if (isSignedOutOnly || pathname === "/") {
    return redirectTo(safePath(searchParams.get("redirect")) ?? (isAdmin ? "/admin" : "/dashboard"));
  }

  if (isAdminRoute) {
    return isAdmin ? response : redirectTo("/dashboard");
  }

  // Unverified people can't book yet. Send them to where they can resend the
  // verification email.
  if (isProtected && !user.email_confirmed_at) {
    return redirectTo("/auth/verify", { status: "pending", ...(user.email ? { email: user.email } : {}) });
  }

  return response;
}
