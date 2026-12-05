import { createAuthClient } from "better-auth/react";

// Used by client components (sign-up / log-in forms, sign-out button).
// The base URL defaults to the current site, so it works locally and on Vercel.
export const authClient = createAuthClient();

export const { signIn, signUp, signOut, useSession } = authClient;
