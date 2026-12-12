import "server-only";

import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { getPrismaClient } from "@/lib/db";

/** Échecs autorisés pour une même adresse e-mail dans la fenêtre. */
export const MAX_FAILURES_PER_EMAIL = 5;
/** Échecs autorisés depuis une même adresse IP dans la fenêtre (plusieurs comptes). */
export const MAX_FAILURES_PER_IP = 20;
export const WINDOW_MINUTES = 15;
const RETENTION_HOURS = 24;

const WINDOW_MS = WINDOW_MINUTES * 60 * 1000;

/** Empreinte de l'adresse IP du visiteur : l'adresse elle-même n'est jamais stockée. */
export async function getClientIpHash() {
  const requestHeaders = await headers();
  const forwarded = requestHeaders.get("x-forwarded-for")?.split(",")[0]?.trim();
  const ip = forwarded || requestHeaders.get("x-real-ip")?.trim() || "unknown";
  return createHash("sha256").update(`iacamci-login:${ip}`).digest("hex");
}

/**
 * Renvoie le nombre de minutes d'attente si la connexion est bloquée, sinon null.
 * Le blocage dépend de l'adresse e-mail saisie, que le compte existe ou non,
 * pour ne pas révéler quelles adresses ont un compte.
 */
export async function getLoginBlockMinutes(email: string, ipHash: string) {
  const prisma = getPrismaClient();
  const since = new Date(Date.now() - WINDOW_MS);

  const [byEmail, byIp] = await Promise.all([
    prisma.loginAttempt.findMany({
      where: { email, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: MAX_FAILURES_PER_EMAIL,
      select: { createdAt: true },
    }),
    prisma.loginAttempt.findMany({
      where: { ipHash, createdAt: { gte: since } },
      orderBy: { createdAt: "desc" },
      take: MAX_FAILURES_PER_IP,
      select: { createdAt: true },
    }),
  ]);

  const blockedUntil = Math.max(
    byEmail.length >= MAX_FAILURES_PER_EMAIL ? byEmail[byEmail.length - 1].createdAt.getTime() + WINDOW_MS : 0,
    byIp.length >= MAX_FAILURES_PER_IP ? byIp[byIp.length - 1].createdAt.getTime() + WINDOW_MS : 0,
  );

  const remainingMs = blockedUntil - Date.now();
  return remainingMs > 0 ? Math.max(1, Math.ceil(remainingMs / 60000)) : null;
}

export async function recordLoginFailure(email: string, ipHash: string) {
  const prisma = getPrismaClient();
  await prisma.loginAttempt.create({ data: { email, ipHash }, select: { id: true } });
  await prisma.loginAttempt.deleteMany({
    where: { createdAt: { lt: new Date(Date.now() - RETENTION_HOURS * 60 * 60 * 1000) } },
  });
}

/** Après une connexion réussie, le compteur de l'adresse e-mail repart à zéro. */
export async function clearLoginFailures(email: string) {
  await getPrismaClient().loginAttempt.deleteMany({ where: { email } });
}
