import NextAuth from "next-auth";
import Credentials from "next-auth/providers/credentials";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

const isShortUrl = (val?: string | null) =>
  !!val && !val.startsWith("data:") && val.length < 500;

export const { handlers, signIn, signOut, auth } = NextAuth({
  providers: [
    Credentials({
      credentials: { email: {}, password: {} },
      authorize: async (credentials) => {
        if (!credentials?.email || !credentials?.password) return null;

        const user = await prisma.user.findUnique({
          where: { email: credentials.email as string },
          include: { company: true },
        });

        if (!user) return null;
        const valid = await bcrypt.compare(
          credentials.password as string,
          user.password
        );
        if (!valid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role as string,
          image: isShortUrl(user.image) ? user.image : null,
          companyName: user.company?.name || null,
        };
      },
    }),
  ],
  callbacks: {
    jwt({ token, user, trigger, session }) {
      if (user) {
        const u = user as {
          id: string;
          role: string;
          name?: string | null;
          image?: string | null;
          companyName?: string | null;
        };

        token.role = u.role;
        token.id = u.id;
        token.name = u.name;
        token.picture = isShortUrl(u.image) ? u.image : null;
        token.companyName = u.companyName;
      }

      if (trigger === "update" && session?.user) {
        if (session.user.name !== undefined) {
          token.name = session.user.name;
        }
        if (session.user.image !== undefined) {
          token.picture = isShortUrl(session.user.image)
            ? session.user.image
            : null;
        }
        if (session.user.companyName !== undefined) {
          token.companyName = session.user.companyName;
        }
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.role = token.role as string;
        session.user.id = token.id as string;
        session.user.name = token.name as string;
        session.user.image = (token.picture as string) || null;
        session.user.companyName = (token.companyName as string) || null;
      }
      return session;
    },
  },
  pages: { signIn: "/login" },
  session: { strategy: "jwt" },
});