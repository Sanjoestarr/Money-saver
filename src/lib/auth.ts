import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { DEFAULT_CATEGORIES } from "@/lib/categories";
import { db } from "@/lib/db";

const googleClientId = process.env.GOOGLE_CLIENT_ID;
const googleClientSecret = process.env.GOOGLE_CLIENT_SECRET;

export const googleEnabled = Boolean(googleClientId && googleClientSecret);

// Vercel gives each deployment extra addresses besides the main one.
// Logins from those must be allowed too, but only for THIS project.
const vercelOrigins = [
  process.env.VERCEL_URL,
  process.env.VERCEL_BRANCH_URL,
  process.env.VERCEL_PROJECT_PRODUCTION_URL,
]
  .filter(Boolean)
  .map((host) => `https://${host}`);

export const auth = betterAuth({
  database: prismaAdapter(db, { provider: "postgresql" }),

  trustedOrigins: [
    ...vercelOrigins,
    "https://money-saver-*-jingsans-projects.vercel.app",
  ],

  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    autoSignIn: true, // log the user in right after they sign up
  },

  // Google login only turns on once both keys are set in the environment.
  socialProviders: googleEnabled
    ? {
        google: {
          clientId: googleClientId!,
          clientSecret: googleClientSecret!,
        },
      }
    : {},

  user: {
    additionalFields: {
      currency: { type: "string", defaultValue: "MYR", input: false },
    },
  },

  // Give every new account a ready-made set of categories.
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          await db.category.createMany({
            data: DEFAULT_CATEGORIES.map((c) => ({ ...c, userId: user.id })),
            skipDuplicates: true,
          });
        },
      },
    },
  },

  // Must stay last: lets server actions set login cookies.
  plugins: [nextCookies()],
});

export type Session = typeof auth.$Infer.Session;
