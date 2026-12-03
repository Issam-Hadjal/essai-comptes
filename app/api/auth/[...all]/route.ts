import { auth } from "@/lib/auth";

// The routes of Better Auth: sign-up, sign-in, sign-out, the links of the emails and the
// session, under /api/auth. The forms call them from the browser (lib/auth-client.ts).
export function GET(request: Request) {
  return auth().handler(request);
}

export function POST(request: Request) {
  return auth().handler(request);
}
