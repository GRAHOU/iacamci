import "server-only";

import { absoluteUrl } from "@/lib/seo";
import { CONTACT_EMAIL } from "@/lib/site-info";

// Envoi d’e-mails par l’API de Resend (https://resend.com), sans dépendance.
// Sans RESEND_API_KEY, aucun e-mail n’est envoyé : le site fonctionne normalement.
//
// Variables d’environnement :
// - RESEND_API_KEY : clé API Resend (secrète, jamais dans le code).
// - EMAIL_FROM : expéditeur. Par défaut l’adresse de test de Resend, qui ne peut
//   écrire qu’à l’adresse du compte Resend tant qu’aucun domaine n’est vérifié.
// - ADMIN_NOTIFICATION_EMAIL : destinataire des alertes. Par défaut CONTACT_EMAIL.

const DEFAULT_FROM = "IA CAMP CI <onboarding@resend.dev>";
const SEND_TIMEOUT_MS = 8000;

type EmailMessage = {
  to: string;
  subject: string;
  text: string;
  html: string;
  replyTo?: string;
};

export function isEmailConfigured() {
  return Boolean(process.env.RESEND_API_KEY?.trim());
}

async function sendEmail(message: EmailMessage) {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    return;
  }

  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from: process.env.EMAIL_FROM?.trim() || DEFAULT_FROM,
      to: [message.to],
      subject: message.subject,
      text: message.text,
      html: message.html,
      ...(message.replyTo ? { reply_to: message.replyTo } : {}),
    }),
    signal: AbortSignal.timeout(SEND_TIMEOUT_MS),
  });

  if (!response.ok) {
    // Le corps de la réponse peut contenir des données : seul le statut est journalisé.
    throw new Error(`Resend responded with HTTP ${response.status}`);
  }
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

type AlertRow = { label: string; value: string };

function renderAlert(title: string, intro: string, rows: AlertRow[], link: { label: string; url: string }) {
  const text = [
    title,
    "",
    intro,
    "",
    ...rows.map((row) => `${row.label} : ${row.value}`),
    "",
    `${link.label} : ${link.url}`,
    "",
    "— IA CAMP CI",
  ].join("\n");

  const rowsHtml = rows
    .map(
      (row) => `<tr>
        <td style="padding:8px 12px;color:#64748b;font-size:13px;vertical-align:top;white-space:nowrap">${escapeHtml(row.label)}</td>
        <td style="padding:8px 12px;color:#0f172a;font-size:14px;white-space:pre-wrap">${escapeHtml(row.value)}</td>
      </tr>`,
    )
    .join("");

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="height:4px;background:linear-gradient(90deg,#2f7bff,#f7891f,#ffc61a,#2fd36a,#a35cff)"></div>
    <div style="padding:24px">
      <p style="margin:0 0 4px;color:#0891b2;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">IA CAMP CI · Administration</p>
      <h1 style="margin:0 0 12px;color:#0f172a;font-size:20px">${escapeHtml(title)}</h1>
      <p style="margin:0 0 16px;color:#334155;font-size:14px;line-height:1.6">${escapeHtml(intro)}</p>
      <table style="width:100%;border-collapse:collapse;background:#f8fafc;border-radius:8px">${rowsHtml}</table>
      <p style="margin:24px 0 0"><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#f7891f;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none">${escapeHtml(link.label)}</a></p>
    </div>
  </div>
</body></html>`;

  return { text, html };
}

function adminRecipient() {
  return process.env.ADMIN_NOTIFICATION_EMAIL?.trim() || CONTACT_EMAIL;
}

function reportEmailError(kind: string, error: unknown) {
  const errorType = error instanceof Error ? error.message : "Unknown error";
  console.error(`Email ${kind} failed (${errorType})`);
}

export async function notifyNewMembershipApplication(details: {
  applicationId: string;
  applicantName: string;
  applicantEmail: string;
  categoryName: string;
  organization: string | null;
}) {
  const to = adminRecipient();
  if (!to || !isEmailConfigured()) {
    return;
  }

  const { text, html } = renderAlert(
    "Nouvelle demande d’adhésion",
    `${details.applicantName} souhaite devenir membre d’IA CAMP CI.`,
    [
      { label: "Nom", value: details.applicantName },
      { label: "E-mail", value: details.applicantEmail },
      { label: "Catégorie", value: details.categoryName },
      ...(details.organization ? [{ label: "Organisation", value: details.organization }] : []),
    ],
    {
      label: "Examiner la demande",
      url: absoluteUrl(`/admin/demandes/${encodeURIComponent(details.applicationId)}`),
    },
  );

  try {
    await sendEmail({
      to,
      subject: `Nouvelle demande d’adhésion : ${details.applicantName}`,
      text,
      html,
      replyTo: details.applicantEmail,
    });
  } catch (error) {
    reportEmailError("membership alert", error);
  }
}

export async function notifyNewOpportunityRequest(details: {
  organization: string;
  contactName: string;
  email: string;
  phone: string | null;
  interestLabel: string;
  message: string;
}) {
  const to = adminRecipient();
  if (!to || !isEmailConfigured()) {
    return;
  }

  const { text, html } = renderAlert(
    "Nouvelle demande d’entreprise",
    `${details.organization} a manifesté son intérêt depuis la page Opportunités.`,
    [
      { label: "Organisation", value: details.organization },
      { label: "Contact", value: details.contactName },
      { label: "E-mail", value: details.email },
      ...(details.phone ? [{ label: "Téléphone", value: details.phone }] : []),
      { label: "Intérêt", value: details.interestLabel },
      { label: "Message", value: details.message },
    ],
    { label: "Voir dans l’administration", url: absoluteUrl("/admin/opportunites?statut=NEW") },
  );

  try {
    await sendEmail({
      to,
      subject: `Nouvelle demande d’entreprise : ${details.organization}`,
      text,
      html,
      replyTo: details.email,
    });
  } catch (error) {
    reportEmailError("opportunity alert", error);
  }
}

export async function notifyNewContactMessage(details: {
  name: string;
  email: string;
  subjectLabel: string;
  message: string;
}) {
  const to = adminRecipient();
  if (!to || !isEmailConfigured()) {
    return;
  }

  const { text, html } = renderAlert(
    "Nouveau message de contact",
    `${details.name} a écrit depuis la page Contact. Répondez directement à cet e-mail.`,
    [
      { label: "Nom", value: details.name },
      { label: "E-mail", value: details.email },
      { label: "Sujet", value: details.subjectLabel },
      { label: "Message", value: details.message },
    ],
    { label: "Voir dans l’administration", url: absoluteUrl("/admin/messages?statut=NEW") },
  );

  try {
    await sendEmail({
      to,
      subject: `Message de contact : ${details.subjectLabel} (${details.name})`,
      text,
      html,
      replyTo: details.email,
    });
  } catch (error) {
    reportEmailError("contact alert", error);
  }
}

// ---------------------------------------------------------------------------
// E-mails envoyés aux membres (confirmation d’adresse, mot de passe oublié).
// Pour écrire à n’importe quelle adresse, Resend exige un nom de domaine vérifié
// (EMAIL_FROM). En développement sans clé, le lien est affiché dans la console du
// serveur pour pouvoir tester ; en production il n’est jamais journalisé.

function renderAccountEmail(title: string, paragraphs: string[], link: { label: string; url: string }, footer: string) {
  const text = [title, "", ...paragraphs.flatMap((paragraph) => [paragraph, ""]), `${link.label} : ${link.url}`, "", footer, "", "— IA CAMP CI"].join("\n");

  const paragraphsHtml = paragraphs
    .map((paragraph) => `<p style="margin:0 0 14px;color:#334155;font-size:15px;line-height:1.6">${escapeHtml(paragraph)}</p>`)
    .join("");

  const html = `<!doctype html>
<html lang="fr"><body style="margin:0;padding:24px;background:#f1f5f9;font-family:Segoe UI,Arial,sans-serif">
  <div style="max-width:560px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e2e8f0">
    <div style="height:4px;background:linear-gradient(90deg,#2f7bff,#f7891f,#ffc61a,#2fd36a,#a35cff)"></div>
    <div style="padding:24px">
      <p style="margin:0 0 4px;color:#0891b2;font-size:12px;font-weight:700;letter-spacing:1px;text-transform:uppercase">IA CAMP CI</p>
      <h1 style="margin:0 0 14px;color:#0f172a;font-size:20px">${escapeHtml(title)}</h1>
      ${paragraphsHtml}
      <p style="margin:22px 0"><a href="${escapeHtml(link.url)}" style="display:inline-block;padding:12px 20px;border-radius:999px;background:#f7891f;color:#ffffff;font-size:14px;font-weight:600;text-decoration:none">${escapeHtml(link.label)}</a></p>
      <p style="margin:0 0 8px;color:#64748b;font-size:13px;line-height:1.6">Si le bouton ne fonctionne pas, copiez ce lien dans votre navigateur :<br><span style="color:#0f172a;word-break:break-all">${escapeHtml(link.url)}</span></p>
      <p style="margin:16px 0 0;color:#64748b;font-size:13px;line-height:1.6">${escapeHtml(footer)}</p>
    </div>
  </div>
</body></html>`;

  return { text, html };
}

/**
 * Envoie un e-mail à un membre. Renvoie false si l’envoi n’est pas possible
 * (aucune clé configurée en production) ou a échoué.
 */
async function sendAccountEmail(kind: string, message: EmailMessage, link: string) {
  if (!isEmailConfigured()) {
    if (process.env.NODE_ENV !== "production") {
      console.info(`[e-mail de développement] ${message.subject} → ${message.to}\n${link}`);
      return true;
    }
    return false;
  }

  try {
    await sendEmail(message);
    return true;
  } catch (error) {
    reportEmailError(kind, error);
    return false;
  }
}

export async function sendPasswordResetEmail(details: { to: string; name: string; url: string; hours: number }) {
  const { text, html } = renderAccountEmail(
    "Réinitialiser votre mot de passe",
    [
      `Bonjour ${details.name},`,
      "Vous avez demandé à réinitialiser le mot de passe de votre compte IA CAMP CI. Cliquez sur le bouton ci-dessous pour en choisir un nouveau.",
      `Ce lien est valable ${details.hours} heure${details.hours > 1 ? "s" : ""} et ne fonctionne qu’une fois.`,
    ],
    { label: "Choisir un nouveau mot de passe", url: details.url },
    "Si vous n’êtes pas à l’origine de cette demande, ignorez cet e-mail : votre mot de passe actuel reste valable.",
  );

  return sendAccountEmail(
    "password reset",
    { to: details.to, subject: "Réinitialiser votre mot de passe IA CAMP CI", text, html },
    details.url,
  );
}

export async function sendEmailVerificationEmail(details: { to: string; name: string; url: string; hours: number }) {
  const { text, html } = renderAccountEmail(
    "Confirmez votre adresse e-mail",
    [
      `Bonjour ${details.name},`,
      "Bienvenue sur IA CAMP CI. Confirmez votre adresse e-mail pour que l’équipe puisse vous écrire au sujet de votre compte et de votre adhésion.",
      `Ce lien est valable ${details.hours} heures.`,
    ],
    { label: "Confirmer mon adresse e-mail", url: details.url },
    "Si vous n’avez pas créé de compte sur IA CAMP CI, ignorez cet e-mail.",
  );

  return sendAccountEmail(
    "email verification",
    { to: details.to, subject: "Confirmez votre adresse e-mail IA CAMP CI", text, html },
    details.url,
  );
}
