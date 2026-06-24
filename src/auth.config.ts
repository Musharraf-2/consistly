import type { NextAuthConfig } from "next-auth";

/**
 * Edge-safe Auth.js config. Contains no Node-only imports (bcrypt/prisma) so it
 * can run inside middleware. The credentials provider lives in `auth.ts`.
 */
export const authConfig = {
  pages: {
    signIn: "/login",
  },
  session: { strategy: "jwt" },
  callbacks: {
    authorized({ auth, request: { nextUrl } }) {
      const isLoggedIn = !!auth?.user;
      const isOnDashboard = nextUrl.pathname.startsWith("/dashboard");
      if (isOnDashboard) return isLoggedIn;
      // Bounce logged-in users away from auth pages.
      if (isLoggedIn && (nextUrl.pathname === "/login" || nextUrl.pathname === "/register")) {
        return Response.redirect(new URL("/dashboard", nextUrl));
      }
      return true;
    },
    jwt({ token, user }) {
      if (user) {
        token.id = user.id as string;
        token.timezone = (user as { timezone?: string }).timezone ?? "UTC";
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id as string;
        session.user.timezone = (token.timezone as string) ?? "UTC";
      }
      return session;
    },
  },
  providers: [],
} satisfies NextAuthConfig;
