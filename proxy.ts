import { NextResponse, type NextRequest } from "next/server";
import { isCheckAuthorized } from "./lib/check-auth";

export function proxy(request: NextRequest) {
  if (!process.env.CHECK_USER || !process.env.CHECK_PASSWORD) {
    return new Response("Analytics access is not configured.", {
      status: 503,
      headers: { "Cache-Control": "no-store" },
    });
  }

  if (isCheckAuthorized(request.headers.get("authorization"))) {
    return NextResponse.next();
  }

  return new Response("Authentication required.", {
    status: 401,
    headers: {
      "WWW-Authenticate": 'Basic realm="Site analytics", charset="UTF-8"',
      "Cache-Control": "no-store",
    },
  });
}

export const config = {
  matcher: ["/check/:path*"],
};
