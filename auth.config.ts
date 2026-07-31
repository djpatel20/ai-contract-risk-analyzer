import type { NextAuthConfig } from "next-auth";
import Google from "next-auth/providers/google";
import GitHub from "next-auth/providers/github";

/**
 * EDGE-SAFE ONLY. This module is bundled into middleware.
 * Never import prisma, bcryptjs, or anything using node: APIs here.
 * The Credentials provider is added in auth.ts for exactly this reason.
 */
export default {
  providers: [
    Google({ allowDangerousEmailAccountLinking: true }),
    GitHub({ allowDangerousEmailAccountLinking: true }),
  ],

  pages: {
    signIn: "/login",
    error: "/auth-error",
  },

  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },

  callbacks: {
    /**
     * Runs on every request that decodes the cookie, INCLUDING in edge
     * middleware. Must stay I/O-free.
     *  - `user` is present only on initial sign-in (Node context) -> seed claims.
     *  - `trigger === "update"` carries the payload from unstable_update().
     */
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id as string;
        token.role = user.role ?? "USER";
        token.emailVerified = user.emailVerified ?? null;
        token.name = user.name ?? token.name;
        token.picture = user.image ?? token.picture;
      }

      if (trigger === "update" && session) {
        if (typeof session.user?.name === "string") token.name = session.user.name;
        if (typeof session.user?.image === "string") token.picture = session.user.image;
      }

      return token;
    },

    async session({ session, token }) {
      session.user.id = token.id;
      session.user.role = token.role;
      session.user.emailVerified = token.emailVerified;
      if (token.name) session.user.name = token.name;
      if (token.picture) session.user.image = token.picture;
      return session;
    },

    /**
     * OAuth email is provider-verified, so mark it verified on first link.
     * Credentials sign-in is gated inside authorize() (auth.ts) instead.
     */
    async signIn({ account, profile }) {
      if (account?.provider === "google") {
        return (profile as { email_verified?: boolean } | undefined)?.email_verified !== false;
      }
      return true;
    },
  },
} satisfies NextAuthConfig;
