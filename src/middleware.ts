import NextAuth from "next-auth";
import { authConfig } from "@/auth.config";

export default NextAuth(authConfig).auth;

export const config = {
  // Run on everything except static assets and the auth API route.
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
