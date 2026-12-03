import { createAuthClient } from "better-auth/react";

// The accounts, from the browser: the forms call /api/auth on the same site, where the
// rate limit applies. Calls made on the server with auth().api are not rate limited.
export const authClient = createAuthClient();
