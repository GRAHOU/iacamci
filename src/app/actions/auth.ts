"use server";

import { redirect } from "next/navigation";
import { after } from "next/server";
import { sendVerificationLink } from "@/lib/account-emails";
import { createSession, deleteSession } from "@/lib/auth";
import { getPrismaClient } from "@/lib/db";
import {
  clearLoginFailures,
  getClientIpHash,
  getLoginBlockMinutes,
  recordLoginFailure,
} from "@/lib/login-throttle";
import { hashPassword, verifyPassword } from "@/lib/password";

export type AuthFormState = {
  error?: string;
};

function getStringField(formData: FormData, name: string) {
  const value = formData.get(name);
  return typeof value === "string" ? value : "";
}

function validEmail(email: string) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isUniqueConstraintError(error: unknown) {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  );
}

function reportAuthError(action: string, error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`Authentication ${action} failed (${errorType})`);
  return {
    error:
      "Le service de connexion est momentanément indisponible. Réessayez dans quelques instants.",
  };
}

function reportThrottleError(step: string, error: unknown) {
  const errorType = error instanceof Error ? error.name : "Unknown error";
  console.error(`Login throttle ${step} failed (${errorType})`);
}

export async function login(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const email = getStringField(formData, "email").trim().toLowerCase();
  const password = getStringField(formData, "password");

  if (!validEmail(email) || password.length === 0 || password.length > 128) {
    return { error: "Adresse e-mail ou mot de passe invalide." };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "La connexion n’est pas encore configurée sur le site. Réessayez plus tard.",
    };
  }

  // Limite des tentatives : si ce service échoue, la connexion reste possible
  // (l'erreur est journalisée) plutôt que de bloquer tout le monde.
  let ipHash: string | null = null;
  try {
    ipHash = await getClientIpHash();
    const blockMinutes = await getLoginBlockMinutes(email, ipHash);
    if (blockMinutes !== null) {
      return {
        error: `Trop de tentatives de connexion. Réessayez dans ${blockMinutes} minute${blockMinutes > 1 ? "s" : ""}.`,
      };
    }
  } catch (error) {
    ipHash = null;
    reportThrottleError("check", error);
  }

  const failLogin = async () => {
    if (ipHash) {
      try {
        await recordLoginFailure(email, ipHash);
      } catch (error) {
        reportThrottleError("record", error);
      }
    }
    return { error: "Adresse e-mail ou mot de passe incorrect." };
  };

  let user;
  try {
    user = await getPrismaClient().user.findUnique({
      where: { email },
      select: { id: true, passwordHash: true, isActive: true },
    });
  } catch (error) {
    return reportAuthError("login lookup", error);
  }

  if (!user || !user.passwordHash) {
    await hashPassword(password);
    return failLogin();
  }

  const passwordMatches = await verifyPassword(password, user.passwordHash);
  if (!user.isActive || !passwordMatches) {
    return failLogin();
  }

  if (ipHash) {
    try {
      await clearLoginFailures(email);
    } catch (error) {
      reportThrottleError("clear", error);
    }
  }

  try {
    await createSession(user.id);
  } catch (error) {
    return reportAuthError("login session", error);
  }

  redirect("/espace");
}

export async function register(
  _previousState: AuthFormState,
  formData: FormData,
): Promise<AuthFormState> {
  const name = getStringField(formData, "name").trim();
  const email = getStringField(formData, "email").trim().toLowerCase();
  const password = getStringField(formData, "password");

  if (name.length < 2 || name.length > 80) {
    return { error: "Le nom doit contenir entre 2 et 80 caractères." };
  }

  if (!validEmail(email)) {
    return { error: "Saisissez une adresse e-mail valide." };
  }

  if (password.length < 6 || password.length > 128) {
    return { error: "Le mot de passe doit contenir entre 6 et 128 caractères." };
  }

  if (!process.env.DATABASE_URL) {
    return {
      error:
        "La création de compte n’est pas encore configurée sur le site. Réessayez plus tard.",
    };
  }

  let user: { id: string; name: string; email: string };
  try {
    const passwordHash = await hashPassword(password);
    user = await getPrismaClient().user.create({
      data: { name, email, passwordHash },
      select: { id: true, name: true, email: true },
    });
  } catch (error) {
    if (isUniqueConstraintError(error)) {
      return { error: "Un compte existe déjà avec cette adresse e-mail." };
    }

    return reportAuthError("registration", error);
  }

  try {
    await createSession(user.id);
  } catch (error) {
    return reportAuthError("registration session", error);
  }

  // E-mail de confirmation envoyé après la réponse, pour ne pas ralentir l’inscription.
  after(async () => {
    try {
      await sendVerificationLink(user);
    } catch (error) {
      const errorType = error instanceof Error ? error.name : "Unknown error";
      console.error(`Registration verification email failed (${errorType})`);
    }
  });

  redirect("/espace");
}

export async function logout() {
  await deleteSession();
  redirect("/connexion");
}
