import type { DefaultSession } from "next-auth";
import type { Role } from "@prisma/client";

// NOTE: `next-auth`'s Session/User and `next-auth/jwt`'s JWT are type-only
// re-exports (`export type { Session } from "@auth/core/types"`), so
// `declare module "next-auth"` augmentation does NOT merge into the actual
// interfaces consumed by the library's own callback signatures — verified by
// `tsc` producing `unknown` on augmented fields. Augmenting the real source
// modules (`@auth/core/types`, `@auth/core/jwt`) is what actually works;
// the `next-auth`/`next-auth/jwt` augmentations are kept alongside for any
// code that imports the types from those specifiers directly.

declare module "@auth/core/types" {
  interface Session {
    user: {
      id: string;
      role: Role;
      emailVerified: Date | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: Role;
    emailVerified?: Date | null;
  }
}

declare module "@auth/core/jwt" {
  interface JWT {
    id: string;
    role: Role;
    emailVerified: Date | null;
  }
}

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      role: Role;
      emailVerified: Date | null;
    } & DefaultSession["user"];
  }

  interface User {
    role?: Role;
    emailVerified?: Date | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id: string;
    role: Role;
    emailVerified: Date | null;
  }
}
