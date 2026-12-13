import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { getPrismaClient } from "@/lib/db";

// Jetons à usage unique envoyés par e-mail (lien de réinitialisation du mot de
// passe, lien de confirmation d’adresse). Seule leur empreinte SHA-256 est
// enregistrée : une fuite de la base ne permet pas d’utiliser les liens.

const PURPOSES = {
  "password-reset": { ttlMs: 60 * 60 * 1000, maxActive: 3 },
  "email-verification": { ttlMs: 48 * 60 * 60 * 1000, maxActive: 3 },
} as const;

export type TokenPurpose = keyof typeof PURPOSES;

type TransactionClient = Parameters<
  Parameters<ReturnType<typeof getPrismaClient>["$transaction"]>[0]
>[0];
type TokenClient = Pick<TransactionClient, "verificationToken">;

/** Durée de validité, en heures, pour l’afficher dans les e-mails. */
export function tokenLifetimeHours(purpose: TokenPurpose) {
  return Math.round(PURPOSES[purpose].ttlMs / (60 * 60 * 1000));
}

function identifierFor(purpose: TokenPurpose, email: string) {
  return `${purpose}:${email}`;
}

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

/** Accepte seulement des jetons de la forme produite par createToken. */
function looksLikeToken(token: string) {
  return /^[A-Za-z0-9_-]{43}$/.test(token);
}

/**
 * Crée un jeton pour cette adresse et renvoie sa valeur en clair (à mettre dans
 * le lien), ou null si trop de liens encore valides ont déjà été envoyés.
 */
export async function createToken(purpose: TokenPurpose, email: string) {
  const prisma = getPrismaClient();
  const now = new Date();
  const identifier = identifierFor(purpose, email);

  await prisma.verificationToken.deleteMany({ where: { expires: { lte: now } } });
  const active = await prisma.verificationToken.count({
    where: { identifier, expires: { gt: now } },
  });
  if (active >= PURPOSES[purpose].maxActive) {
    return null;
  }

  const token = randomBytes(32).toString("base64url");
  await prisma.verificationToken.create({
    data: {
      identifier,
      token: hashToken(token),
      expires: new Date(now.getTime() + PURPOSES[purpose].ttlMs),
    },
    select: { token: true },
  });
  return token;
}

/** Renvoie l’adresse e-mail liée au jeton s’il est valide, sinon null. */
export async function findTokenEmail(
  purpose: TokenPurpose,
  token: string,
  client: TokenClient = getPrismaClient(),
) {
  if (!looksLikeToken(token)) {
    return null;
  }
  const record = await client.verificationToken.findUnique({
    where: { token: hashToken(token) },
    select: { identifier: true, expires: true },
  });
  const prefix = `${purpose}:`;
  if (!record || record.expires <= new Date() || !record.identifier.startsWith(prefix)) {
    return null;
  }
  return record.identifier.slice(prefix.length);
}

/** Invalide tous les liens de ce type envoyés à cette adresse. */
export async function deleteTokens(
  purpose: TokenPurpose,
  email: string,
  client: TokenClient = getPrismaClient(),
) {
  await client.verificationToken.deleteMany({ where: { identifier: identifierFor(purpose, email) } });
}
