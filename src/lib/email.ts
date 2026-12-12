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
