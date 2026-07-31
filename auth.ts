import NextAuth, { CredentialsSignin } from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { PrismaAdapter } from "@auth/prisma-adapter";
import { compare } from "bcryptjs";

import authConfig from "./auth.config";
import { prisma } from "@/lib/db";
import { signInSchema } from "@/lib/validations/auth";

/** Surfaces a machine-readable `code` in the redirect URL. Keep coarse —
 *  Auth.js docs warn this string is exposed in the URL. */
class InvalidCredentials extends CredentialsSignin {
  code = "invalid_credentials";
}
class EmailNotVerified extends CredentialsSignin {
  code = "email_not_verified";
}

export const { handlers, auth, signIn, signOut, unstable_update } = NextAuth({
  ...authConfig,
  adapter: PrismaAdapter(prisma),
  session: { strategy: "jwt", maxAge: 30 * 24 * 60 * 60 },
  providers: [
    ...authConfig.providers,
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (raw) => {
        const parsed = signInSchema.safeParse(raw);
        if (!parsed.success) throw new InvalidCredentials();

        const { email, password } = parsed.data;
        const user = await prisma.user.findUnique({
          where: { email },
          select: {
            id: true,
            email: true,
            name: true,
            image: true,
            role: true,
            emailVerified: true,
            passwordHash: true,
          },
        });

        // OAuth-only accounts have passwordHash === null. Do not leak which.
        if (!user?.passwordHash) throw new InvalidCredentials();
        if (!(await compare(password, user.passwordHash))) throw new InvalidCredentials();

        // Gate unverified users AFTER password verification, so the
        // "unverified" signal can't be used to enumerate valid addresses.
        if (!user.emailVerified) throw new EmailNotVerified();

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { passwordHash: _drop, ...safe } = user;
        return safe;
      },
    }),
  ],
});
