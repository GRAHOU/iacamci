import "server-only";

import { getPrismaClient } from "@/lib/db";
import { membershipStatusWhere } from "@/lib/members";

const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

/** Chiffres clés et dernières demandes pour le tableau de bord de l’administration. */
export async function getDashboardData() {
  const prisma = getPrismaClient();
  const weekAgo = new Date(Date.now() - WEEK_MS);

  const [
    accounts,
    newAccounts,
    activeMembers,
    pendingPayments,
    pendingApplications,
    newOpportunities,
    newContactMessages,
    upcomingSessions,
    applicationsToReview,
    latestOpportunities,
    recentActivity,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.user.count({ where: { createdAt: { gte: weekAgo } } }),
    prisma.membership.count({ where: membershipStatusWhere("ACTIVE") }),
    prisma.membership.count({ where: { status: "PENDING_PAYMENT" } }),
    prisma.membershipApplication.count({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
    }),
    prisma.opportunityRequest.count({ where: { status: "NEW" } }),
    prisma.contactMessage.count({ where: { status: "NEW" } }),
    prisma.trainingSession.findMany({
      where: { status: "PUBLISHED", endsAt: { gte: new Date() } },
      select: { _count: { select: { registrations: true } } },
    }),
    prisma.membershipApplication.findMany({
      where: { status: { in: ["SUBMITTED", "UNDER_REVIEW"] } },
      orderBy: { submittedAt: "asc" },
      take: 5,
      select: {
        id: true,
        status: true,
        submittedAt: true,
        user: { select: { name: true } },
        category: { select: { name: true } },
      },
    }),
    prisma.opportunityRequest.findMany({
      where: { status: "NEW" },
      orderBy: { createdAt: "desc" },
      take: 5,
      select: { id: true, organization: true, interest: true, createdAt: true },
    }),
    prisma.auditLog.findMany({
      orderBy: { createdAt: "desc" },
      take: 8,
      select: {
        id: true,
        action: true,
        createdAt: true,
        actor: { select: { name: true } },
      },
    }),
  ]);

  return {
    stats: {
      accounts,
      newAccounts,
      activeMembers,
      pendingPayments,
      pendingApplications,
      newOpportunities,
      newContactMessages,
      upcomingSessions: upcomingSessions.length,
      upcomingRegistrations: upcomingSessions.reduce(
        (sum, session) => sum + session._count.registrations,
        0,
      ),
    },
    applicationsToReview,
    latestOpportunities,
    recentActivity,
  };
}

const auditActionLabels: Record<string, string> = {
  "membership_application.under_review": "a mis une demande d’adhésion en examen",
  "membership_application.accepted": "a accepté une demande d’adhésion",
  "membership_application.rejected": "a refusé une demande d’adhésion",
  "membership_application.on_hold": "a mis une demande d’adhésion en attente",
  "membership_application.submitted": "a envoyé une demande d’adhésion",
  "opportunity_request.new": "a remis une demande d’entreprise à « Nouvelle »",
  "opportunity_request.contacted": "a marqué une demande d’entreprise « Contactée »",
  "opportunity_request.closed": "a clôturé une demande d’entreprise",
  "membership_category.created": "a créé une catégorie d’adhésion",
  "membership_category.updated": "a modifié une catégorie d’adhésion",
  "membership_category.activated": "a ouvert une catégorie d’adhésion",
  "membership_category.deactivated": "a fermé une catégorie d’adhésion",
  "user.profile_updated": "a mis à jour ses informations",
  "user.password_changed": "a changé son mot de passe",
  "user.password_reset": "a réinitialisé son mot de passe",
  "user.email_verified": "a confirmé son adresse e-mail",
  "user.deleted": "a supprimé son compte",
  "user_role.granted": "a donné l’accès administrateur à un compte",
  "user_role.revoked": "a retiré l’accès administrateur d’un compte",
  "training_session.created": "a créé une session de formation",
  "training_session.updated": "a modifié une session de formation",
  "training_registration.created": "s’est inscrit à une session de formation",
  "training_registration.canceled": "a annulé son inscription à une session",
  "news_post.created": "a créé un brouillon d’actualité",
  "news_post.updated": "a modifié une actualité",
  "news_post.published": "a publié une actualité",
  "news_post.unpublished": "a retiré une actualité du site",
  "contact_message.new": "a remis un message de contact à « Nouveau »",
  "contact_message.answered": "a marqué un message de contact « Répondu »",
  "contact_message.archived": "a archivé un message de contact",
  "export.members": "a exporté la liste des membres",
  "export.applications": "a exporté les demandes d’adhésion",
  "export.registrations": "a exporté les inscrits d’une session",
};

export function describeAuditAction(action: string) {
  return auditActionLabels[action] ?? action;
}
