import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/lib/auth";

// All login endpoints live under /api/auth/* (sign-up, sign-in, Google callback, sign-out...)
export const { GET, POST } = toNextJsHandler(auth);
