import { NextResponse, type NextRequest } from "next/server";
import { WORKSPACE_COOKIE, WORKSPACE_HEADER, WORKSPACE_MAX_AGE, parseWorkspaceId } from "@/lib/workspace-cookie";

/** Gives every new browser a workspace id; pages read it from the cookie (or, on the first visit, the header). */
export function proxy(request: NextRequest) {
  const headers = new Headers(request.headers);
  headers.delete(WORKSPACE_HEADER); // only the proxy may set it
  if (parseWorkspaceId(request.cookies.get(WORKSPACE_COOKIE)?.value)) {
    return NextResponse.next({ request: { headers } });
  }
  const id = crypto.randomUUID();
  headers.set(WORKSPACE_HEADER, id);
  const response = NextResponse.next({ request: { headers } });
  response.cookies.set({
    name: WORKSPACE_COOKIE,
    value: id,
    httpOnly: true,
    sameSite: "lax",
    secure: request.nextUrl.protocol === "https:",
    path: "/",
    maxAge: WORKSPACE_MAX_AGE,
  });
  return response;
}

export const config = {
  // Pages only: API calls come from pages that already set the cookie; skip assets.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|opengraph-image|.*\\..*).*)"],
};
