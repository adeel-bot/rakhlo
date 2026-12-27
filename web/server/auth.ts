import "server-only";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { getDb } from "./db";
import * as schema from "./schema";
import { roles } from "./rules";

function setting(name: string) {
  const value = process.env[name];
  if (!value) throw new Error(name + " is not set.");
  return value;
}
function create() {
  return betterAuth({
    baseURL: setting("BETTER_AUTH_URL"),
    secret: setting("BETTER_AUTH_SECRET"),
    database: drizzleAdapter(getDb(), { provider: "pg", schema }),
    socialProviders: {
      google: {
        clientId: setting("GOOGLE_CLIENT_ID"),
        clientSecret: setting("GOOGLE_CLIENT_SECRET"),
      },
    },
    // A failed sign-in comes back to our own page, not the library's error page.
    onAPIError: { errorURL: new URL("/signin", setting("BETTER_AUTH_URL")).href },
    user: {
      additionalFields: {
        // input: false means nobody can choose their own role while signing in.
        role: {
          type: [...roles],
          required: false,
          defaultValue: "Customer",
          input: false,
        },
      },
    },
    plugins: [nextCookies()],
  });
}
let auth: ReturnType<typeof create> | undefined;
export const getAuth = () => (auth ??= create());
