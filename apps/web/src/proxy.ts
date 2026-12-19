import { NextResponse, type NextRequest } from "next/server";

// Signed-out visitors never see the admin shell; role checks happen in the admin layout and the API
export function proxy(request: NextRequest) {
  if (request.cookies.has("accessToken")) return NextResponse.next();

  const signIn = new URL("/auth/signin", request.url);
  signIn.searchParams.set("from", request.nextUrl.pathname + request.nextUrl.search);
  return NextResponse.redirect(signIn);
}

export const config = { matcher: ["/admin/:path*"] };
