import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { cookies } from "next/headers";
import { getPrismaClient } from "@/lib/db";

const SESSION_COOKIE = "iacamci_session";
const SESSION_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function createSession(userId: string) {
  const cookieStore = await cookies();
  const previousToken = cookieStore.get(SESSION_COOKIE)?.value;
  const prisma = getPrismaClient();
  if (previousToken) {
    await prisma.session.deleteMany({
      where: { sessionToken: hashSessionToken(previousToken) },
    });
  }

  const token = randomBytes(32).toString("base64url");
  const expires = new Date(Date.now() + SESSION_DURATION_MS);

  await prisma.session.create({
    data: {
      sessionToken: hashSessionToken(token),
      userId,
      expires,
    },
  });

  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires,
    path: "/",
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;

  if (token && process.env.DATABASE_URL) {
    await getPrismaClient().session.deleteMany({
      where: { sessionToken: hashSessionToken(token) },
    });
  }

  cookieStore.delete(SESSION_COOKIE);
}

export const getCurrentUser = cache(async () => {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  if (!token || !process.env.DATABASE_URL) {
    return null;
  }

  const session = await getPrismaClient().session.findUnique({
    where: { sessionToken: hashSessionToken(token) },
    select: {
      expires: true,
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          emailVerified: true,
          isActive: true,
        },
      },
    },
  });

  if (!session || session.expires <= new Date() || !session.user.isActive) {
    return null;
  }

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    emailVerified: session.user.emailVerified,
  };
});
