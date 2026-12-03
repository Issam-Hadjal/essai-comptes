import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "./auth";
import { signInPath } from "./auth-ui";

// The member signed in on this request, as the pages see them: what they show, nothing
// more. Without a valid session, the visitor goes to the sign-in page, then back.
// Call it inside a <Suspense>: it reads the request.
export type CurrentUser = { id: string; name: string; email: string };

export async function currentUser(back: string): Promise<CurrentUser> {
  // The request first: during next build it never resolves, so the page is not
  // prerendered and the build never opens the database.
  const request = await headers();
  const session = await auth().api.getSession({ headers: request });
  if (!session) redirect(signInPath(back));
  return { id: session.user.id, name: session.user.name, email: session.user.email };
}
